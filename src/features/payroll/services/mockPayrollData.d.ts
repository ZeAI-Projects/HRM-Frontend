export interface MockPayrollSlip {
  id: string;
  month: string;
  monthNumber: number;
  payDate: string;
  paymentDateLong: string;
  status: "Paid" | "Processing";
}

export const MOCK_PAYROLL_SLIPS: MockPayrollSlip[];
