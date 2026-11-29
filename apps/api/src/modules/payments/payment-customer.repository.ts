import { BaseRepository } from "@/database/base.repository.js";

import type { PaymentCustomer } from "./payment-customer.entity.js";

export class PaymentCustomerRepository extends BaseRepository<PaymentCustomer> {}
