import { EntityManager } from "@mikro-orm/postgresql";
import {
  BadRequestException,
  ConflictException,
  GoneException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import type Stripe from "stripe";

import { CartService } from "@/modules/cart/cart.service.js";
import { PaymentsService } from "@/modules/payments/payments.service.js";

import type { OrderPaymentResponseDto } from "./dto/order-payment-response.dto.js";
import type { OrderResponseDto } from "./dto/order-response.dto.js";
import type { PlaceOrderResponseDto } from "./dto/place-order-response.dto.js";
import type { PlaceOrderDto } from "./dto/place-order.dto.js";
import { OrderMapper } from "./order.mapper.js";
import { OrderRepository } from "./order.repository.js";
import { ORDER_MIN_TOTAL_PRICE } from "./orders.constants.js";

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly orders: OrderRepository,
    private readonly cartService: CartService,
    private readonly paymentsService: PaymentsService,
    private readonly em: EntityManager,
  ) {}

  async placeOrder(
    userId: string,
    dto: PlaceOrderDto,
  ): Promise<PlaceOrderResponseDto> {
    const cartItems = await this.cartService.getItemsWithProducts(userId);
    if (cartItems.length === 0) {
      throw new BadRequestException("Cart is empty");
    }

    const items = cartItems.map((cartItem) => {
      const variant = cartItem.variant.getEntity();

      return {
        variant: cartItem.variant,
        name: variant.product.getEntity().name,
        size: variant.size,
        crust: variant.crust,
        unitPrice: variant.price,
        quantity: cartItem.quantity,
      };
    });
    const totalPrice = items.reduce(
      (total, item) => total + item.unitPrice * item.quantity,
      0,
    );
    if (totalPrice < ORDER_MIN_TOTAL_PRICE) {
      throw new BadRequestException(
        `Order total must be at least ${ORDER_MIN_TOTAL_PRICE} grosze`,
      );
    }

    const order = this.orders.create({
      user: userId,
      phone: dto.phone,
      address: {
        city: dto.address.city,
        street: dto.address.street,
        house: dto.address.house,
        entrance: dto.address.entrance ?? null,
        doorCode: dto.address.doorCode ?? null,
        floor: dto.address.floor ?? null,
        apartment: dto.address.apartment ?? null,
        courierComment: dto.address.courierComment ?? null,
      },
      totalPrice,
      items,
    });

    const paymentIntent = await this.paymentsService.createPaymentIntent({
      userId,
      orderId: order.id,
      amount: totalPrice,
      saveCard: dto.saveCard,
    });

    order.stripePaymentIntentId = paymentIntent.paymentIntentId;

    await this.orders.persist(order).flush();

    this.logger.log(
      { orderId: order.id, totalPrice, itemsCount: items.length },
      "Order placed",
    );

    return OrderMapper.toPlaceOrderResponse(order);
  }

  async getOrders(userId: string): Promise<OrderResponseDto[]> {
    const orders = await this.orders.findAllWithItemsByUser(userId);

    return OrderMapper.toResponseArray(orders);
  }

  async getOrder(userId: string, orderId: string): Promise<OrderResponseDto> {
    const order = await this.orders.findOneWithItemsByIdAndUser(
      orderId,
      userId,
    );
    if (!order) {
      throw new NotFoundException("Order not found");
    }

    return OrderMapper.toResponse(order);
  }

  async cancelOrder(userId: string, orderId: string): Promise<void> {
    await this.em.transactional(async () => {
      const order = await this.orders.findForCancellation(orderId, userId);
      if (!order) throw new NotFoundException("Order not found");
      if (order.status === "cancelled") return;

      if (
        order.status !== "pending_payment" &&
        order.status !== "payment_failed" &&
        order.status !== "preparing"
      ) {
        throw new ConflictException("Order can no longer be cancelled");
      }
      if (!order.stripePaymentIntentId) {
        throw new InternalServerErrorException("Order has no payment intent");
      }

      if (order.status === "preparing") {
        await this.paymentsService.refundPayment(order.stripePaymentIntentId);
      } else {
        await this.paymentsService.cancelPayment(order.stripePaymentIntentId);
      }
      order.status = "cancelled";
    });
  }

  async getOrderPayment(
    userId: string,
    orderId: string,
  ): Promise<OrderPaymentResponseDto> {
    const order = await this.orders.findOneByIdAndUser(orderId, userId);
    if (!order) {
      throw new NotFoundException("Order not found");
    }
    if (order.status === "cancelled") {
      throw new GoneException("Order is cancelled");
    }
    if (
      order.status !== "pending_payment" &&
      order.status !== "payment_failed"
    ) {
      throw new ConflictException("Order is already paid");
    }
    if (!order.stripePaymentIntentId) {
      throw new InternalServerErrorException("Order has no payment intent");
    }

    const clientSecret = await this.paymentsService.getClientSecret(
      order.stripePaymentIntentId,
    );

    return OrderMapper.toPaymentResponse(order, clientSecret);
  }

  async handlePaymentWebhook(
    rawBody: Buffer | undefined,
    signature: string | undefined,
  ): Promise<void> {
    const event = this.paymentsService.constructWebhookEvent(
      rawBody,
      signature,
    );

    await this.handlePaymentEvent(event);
  }

  private async handlePaymentEvent(event: Stripe.Event): Promise<void> {
    this.logger.log(
      { eventId: event.id, type: event.type },
      "Payment webhook received",
    );

    switch (event.type) {
      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object;
        const userId = await this.em.transactional(async () => {
          const paidUserId = await this.orders.markPaid(paymentIntent.id);
          if (paidUserId) {
            await this.cartService.clearCart(paidUserId);
          }
          return paidUserId;
        });
        if (userId) {
          this.logger.log(
            {
              orderId: paymentIntent.metadata.orderId,
              paymentIntentId: paymentIntent.id,
            },
            "Order paid",
          );
        }
        return;
      }
      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object;
        await this.orders.markFailed(paymentIntent.id);
        this.logger.warn(
          {
            orderId: paymentIntent.metadata.orderId,
            paymentIntentId: paymentIntent.id,
            code: paymentIntent.last_payment_error?.code,
          },
          "Order payment failed",
        );
        return;
      }
      default:
        return;
    }
  }
}
