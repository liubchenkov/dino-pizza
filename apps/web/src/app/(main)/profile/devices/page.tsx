import Link from "next/link";

import { AuthDevices } from "@/features/auth";
import { ROUTES } from "@/shared/config/routes.config";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/ui/breadcrumb";

export default function ProfileDevicesPage() {
  return (
    <>
      <Breadcrumb aria-label="Навигация по профилю">
        <BreadcrumbList className="min-h-9 gap-2">
          <BreadcrumbItem className="font-medium">
            <BreadcrumbLink render={<Link href={ROUTES.profile} />}>
              Профиль
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="[&>svg]:size-4" />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold">
              Устройства
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <AuthDevices />
    </>
  );
}
