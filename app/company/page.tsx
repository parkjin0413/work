export const dynamic = "force-dynamic";

import { PageErrorBox, PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { withRetry } from "@/lib/supabase/withRetry";
import { listPartners } from "@/lib/partners/partnersStore";
import { listDepartmentsWithEmployees } from "@/lib/employees/employeesStore";
import { listVehicles } from "@/lib/vehicles/vehiclesStore";
import { PartnersBoard } from "@/app/partners/PartnersBoard";
import { EmployeesBoard } from "@/app/employees/EmployeesBoard";
import { VehiclesCard } from "./VehiclesCard";

export default async function CompanyPage() {
  let partners;
  let departments;
  let vehicles;

  try {
    [partners, departments, vehicles] = await Promise.all([
      withRetry(() => listPartners(), "company/partners"),
      withRetry(() => listDepartmentsWithEmployees(), "company/employees"),
      withRetry(() => listVehicles(), "company/vehicles"),
    ]);
  } catch (error) {
    console.error("[company] 조회 실패:", error);
    return (
      <PageShell>
        <PageHeader title="회사" />
        <PageErrorBox>
          회사·직원 정보를 불러오지 못했습니다. Supabase 연결 상태와 0019_company_vehicles.sql 마이그레이션 실행 여부를
          확인해주세요.
        </PageErrorBox>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader title="회사" />

      {/* 거래처(왼쪽 넓게) · 회사 차량(오른쪽 좁게)을 구역 제목으로 나눠 둔다 */}
      <div className="mt-6 grid items-start gap-x-6 gap-y-10 2xl:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <PartnersBoard partners={partners} />
        <VehiclesCard vehicles={vehicles} />
      </div>

      <section id="employees" aria-label="직원명단" className="mt-10 scroll-mt-20">
        <EmployeesBoard departments={departments} partners={partners} />
      </section>
    </PageShell>
  );
}
