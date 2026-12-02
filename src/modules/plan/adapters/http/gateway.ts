import type { ClinicDoctor } from "@/modules/clinic/domain/clinic";
import type { BackendGateway } from "@/platform/http/types";
import type { ID } from "@/shared/id";
import type { Currency } from "@/shared/money";

import type {
  PatientReader,
  PatientWriter,
  PlanReader,
  PlanWriter,
} from "../../application/ports";
import type { Patient, Plan, PlanItem, PlanStatus, Visit, Discount, Situation } from "../../domain/plan";

type RawPatient = {
  id: string;
  workspace_id?: string;
  name: string;
  contact?: string;
  country?: string;
  created_at?: string;
};

type RawSituationDoctor = {
  name?: string;
  title?: string;
  subtitle?: string;
  bio?: string;
  photo_key?: string;
  photoKey?: string;
  stats?: { value?: string; label?: string }[];
};

type RawSituation = {
  xray_key?: string;
  chart_teeth?: string[];
  tooth_findings?: { tooth: string; status: string; note?: string }[];
  general_diagnoses?: string[];
  xrayKey?: string;
  chartTeeth?: string[];
  toothFindings?: { tooth: string; status: string; note?: string }[];
  generalDiagnoses?: string[];
  doctor?: RawSituationDoctor;
  doctors?: RawSituationDoctor[];
  template_id?: string;
  templateId?: string;
};

type RawPlan = {
  id: string;
  workspace_id?: string;
  patient_id: string;
  title: string;
  kind: "classic";
  status: "draft" | "ready" | "sent" | "viewed" | "accepted" | "expired" | string;
  currency: string;
  palette?: "navy" | "forest" | "rose" | "slate";
  locale?: "tr" | "en" | "ar" | "ru";
  diagnoses: string[];
  situation?: RawSituation;
  totals_subtotal: number;
  totals_discount: number;
  totals_grand: number;
  snapshot_json?: unknown;
  pdf_quota_charged_at?: string | null;
  free_edits_used?: number;
  created_at?: string;
  updated_at?: string;
  patient?: RawPatient;
  visits?: RawVisit[];
  items?: RawPlanItem[];
  discounts?: RawDiscount[];
};

type RawVisit = {
  id: string;
  plan_id?: string;
  order_num: number;
  title: string;
  phase_label?: string;
  visit_date?: string;
  healing_note?: string;
  chart_teeth?: string[];
};

type RawPlanItem = {
  id?: string;
  plan_id?: string;
  visit_id?: string;
  treatment_id?: string;
  treatment_name: string;
  animation_code?: string;
  tooth_number?: string;
  teeth?: string[];
  description?: string;
  quantity: number;
  unit_price: number;
  is_package: boolean;
  order_num?: number;
};

type RawDiscount = {
  id?: string;
  plan_id?: string;
  label: string;
  amount: number;
  order_num?: number;
};

export class PlanHttpGateway
  implements PlanReader, PlanWriter, PatientReader, PatientWriter
{
  constructor(private readonly http: BackendGateway) {}

  async listPlans(accessToken?: string): Promise<Plan[]> {
    const res = await this.http.request<{ plans: RawPlan[] }>({
      path: "/v1/plans",
      accessToken,
    });
    return (res.plans ?? []).map(toPlanDomain);
  }

  async getById(id: ID, accessToken?: string): Promise<Plan> {
    const res = await this.http.request<RawPlan>({
      path: `/v1/plans/${id}`,
      accessToken,
    });
    return toPlanDomain(res);
  }

  async createPlan(
    input: {
      patientId: string;
      title?: string;
      currency?: string;
      palette?: string;
      locale?: string;
      diagnoses?: string[];
      situation?: Situation;
    },
    accessToken?: string
  ): Promise<Plan> {
    const res = await this.http.request<RawPlan>({
      path: "/v1/plans",
      method: "POST",
      accessToken,
      body: {
        patient_id: input.patientId,
        title: input.title,
        currency: input.currency,
        palette: input.palette,
        locale: input.locale,
        diagnoses: input.diagnoses,
        situation: toSituationBody(input.situation),
      },
    });
    return toPlanDomain(res);
  }

  async updatePlanHeader(
    id: ID,
    input: {
      title?: string;
      diagnoses?: string[];
      palette?: string;
      locale?: string;
      currency?: string;
      situation?: Situation;
    },
    accessToken?: string
  ): Promise<Plan> {
    const rawSituation = toSituationBody(input.situation);

    const res = await this.http.request<RawPlan>({
      path: `/v1/plans/${id}`,
      method: "PATCH",
      accessToken,
      body: {
        title: input.title,
        diagnoses: input.diagnoses,
        palette: input.palette,
        locale: input.locale,
        currency: input.currency,
        situation: rawSituation,
      },
    });
    return toPlanDomain(res);
  }

  async putVisits(
    id: ID,
    visits: {
      id?: string;
      order_num: number;
      title: string;
      phase_label?: string;
      visit_date?: string;
      healing_note?: string;
      chart_teeth?: string[];
    }[],
    accessToken?: string
  ): Promise<Plan> {
    const res = await this.http.request<RawPlan>({
      path: `/v1/plans/${id}/visits`,
      method: "PUT",
      accessToken,
      body: { visits },
    });
    return toPlanDomain(res);
  }

  async putItems(
    id: ID,
    items: {
      id?: string;
      visit_id?: string;
      treatment_id?: string;
      treatment_name?: string;
      animation_code?: string;
      tooth_number?: string;
      teeth?: string[];
      description?: string;
      quantity: number;
      unit_price?: number;
      is_package: boolean;
      order_num?: number;
    }[],
    accessToken?: string
  ): Promise<Plan> {
    const res = await this.http.request<RawPlan>({
      path: `/v1/plans/${id}/items`,
      method: "PUT",
      accessToken,
      body: { items },
    });
    return toPlanDomain(res);
  }

  async putDiscounts(
    id: ID,
    discounts: {
      id?: string;
      label: string;
      amount: number;
      order_num?: number;
    }[],
    accessToken?: string
  ): Promise<Plan> {
    const res = await this.http.request<RawPlan>({
      path: `/v1/plans/${id}/discounts`,
      method: "PUT",
      accessToken,
      body: { discounts },
    });
    return toPlanDomain(res);
  }

  async markReady(id: ID, accessToken?: string): Promise<Plan> {
    const res = await this.http.request<RawPlan>({
      path: `/v1/plans/${id}/ready`,
      method: "POST",
      accessToken,
    });
    return toPlanDomain(res);
  }

  async reopenDraft(id: ID, accessToken?: string): Promise<Plan> {
    const res = await this.http.request<RawPlan>({
      path: `/v1/plans/${id}/reopen`,
      method: "POST",
      accessToken,
    });
    return toPlanDomain(res);
  }

  async list(accessToken?: string): Promise<Patient[]> {
    const res = await this.http.request<{ patients: RawPatient[] }>({
      path: "/v1/patients",
      accessToken,
    });
    return (res.patients ?? []).map(toPatientDomain);
  }

  async getPatientById(id: ID, accessToken?: string): Promise<Patient> {
    const res = await this.http.request<RawPatient>({
      path: `/v1/patients/${id}`,
      accessToken,
    });
    return toPatientDomain(res);
  }

  async getPatient(id: ID, accessToken?: string): Promise<Patient> {
    return this.getPatientById(id, accessToken);
  }

  async createPatient(
    input: { name: string; contact?: string; country?: string },
    accessToken?: string
  ): Promise<Patient> {
    const res = await this.http.request<RawPatient>({
      path: "/v1/patients",
      method: "POST",
      accessToken,
      body: input,
    });
    return toPatientDomain(res);
  }
}

function toPatientDomain(raw: RawPatient): Patient {
  return {
    id: raw.id as ID,
    workspaceId: raw.workspace_id ? (raw.workspace_id as ID) : undefined,
    name: raw.name ?? "",
    contact: raw.contact ?? "",
    country: raw.country ?? "",
    createdAt: raw.created_at,
  };
}

function toPlanDomain(raw: RawPlan): Plan {
  return {
    id: raw.id as ID,
    workspaceId: raw.workspace_id ? (raw.workspace_id as ID) : undefined,
    patientId: raw.patient_id as ID,
    title: raw.title ?? "",
    kind: "classic",
    status: (raw.status as PlanStatus) ?? "draft",
    currency: (raw.currency as Currency) ?? "TRY",
    palette: raw.palette ?? "navy",
    locale: raw.locale ?? "tr",
    diagnoses: raw.diagnoses ?? [],
    situation: toSituationDomain(raw.situation),
    totalsSubtotal: raw.totals_subtotal ?? 0,
    totalsDiscount: raw.totals_discount ?? 0,
    totalsGrand: raw.totals_grand ?? 0,
    snapshotJson: raw.snapshot_json,
    pdfQuotaChargedAt: raw.pdf_quota_charged_at ?? undefined,
    freeEditsUsed: raw.free_edits_used ?? 0,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    patient: raw.patient ? toPatientDomain(raw.patient) : undefined,
    visits: (raw.visits ?? []).map(toVisitDomain),
    items: (raw.items ?? []).map(toItemDomain),
    discounts: (raw.discounts ?? []).map(toDiscountDomain),
  };
}

function toVisitDomain(raw: RawVisit): Visit {
  return {
    id: raw.id as ID,
    planId: raw.plan_id ? (raw.plan_id as ID) : undefined,
    orderNum: raw.order_num ?? 0,
    title: raw.title ?? "",
    phaseLabel: raw.phase_label ?? "",
    visitDate: raw.visit_date ?? "",
    healingNote: raw.healing_note ?? "",
    chartTeeth: raw.chart_teeth ?? [],
  };
}

function toItemDomain(raw: RawPlanItem): PlanItem {
  return {
    id: raw.id ? (raw.id as ID) : undefined,
    planId: raw.plan_id ? (raw.plan_id as ID) : undefined,
    visitId: raw.visit_id ? (raw.visit_id as ID) : undefined,
    treatmentId: raw.treatment_id ? (raw.treatment_id as ID) : undefined,
    treatmentName: raw.treatment_name ?? "",
    animationCode: raw.animation_code,
    toothNumber: raw.tooth_number,
    teeth: raw.teeth ?? (raw.tooth_number ? [raw.tooth_number] : []),
    description: raw.description ?? "",
    quantity: raw.quantity ?? 1,
    unitPrice: raw.unit_price ?? 0,
    isPackage: Boolean(raw.is_package),
    orderNum: raw.order_num,
  };
}

function toDiscountDomain(raw: RawDiscount): Discount {
  return {
    id: raw.id ? (raw.id as ID) : undefined,
    planId: raw.plan_id ? (raw.plan_id as ID) : undefined,
    label: raw.label ?? "",
    amount: raw.amount ?? 0,
    orderNum: raw.order_num,
  };
}

function toSituationDoctorBody(doc: ClinicDoctor) {
  return {
    name: doc.name,
    title: doc.title,
    subtitle: doc.subtitle,
    bio: doc.bio,
    photo_key: doc.photoKey,
    stats: doc.stats,
  };
}

function toSituationBody(sit?: Situation): Record<string, unknown> | undefined {
  if (!sit) return undefined;
  const doctors = (sit.doctors ?? []).filter((d) => d.name?.trim());
  const primaryDoctor =
    sit.doctor && sit.doctor.name?.trim() ? sit.doctor : doctors[0];
  return {
    xray_key: sit.xrayKey,
    chart_teeth: sit.chartTeeth,
    tooth_findings: sit.toothFindings?.map((tf) => ({
      tooth: tf.tooth,
      status: tf.status,
      note: tf.note,
    })),
    general_diagnoses: sit.generalDiagnoses,
    ...(primaryDoctor ? { doctor: toSituationDoctorBody(primaryDoctor) } : {}),
    ...(doctors.length > 0
      ? { doctors: doctors.map(toSituationDoctorBody) }
      : {}),
    ...(sit.templateId?.trim() ? { template_id: sit.templateId.trim() } : {}),
  };
}

function toSituationDoctorDomain(rawDoc: RawSituationDoctor): ClinicDoctor {
  return {
    name: rawDoc.name ?? "",
    title: rawDoc.title ?? "",
    subtitle: rawDoc.subtitle ?? "",
    bio: rawDoc.bio ?? "",
    photoKey: rawDoc.photo_key ?? rawDoc.photoKey ?? "",
    stats: (rawDoc.stats ?? []).map((s) => ({
      value: s.value ?? "",
      label: s.label ?? "",
    })),
  };
}

function toSituationDomain(raw?: RawSituation): Situation | undefined {
  if (!raw) return undefined;
  const findings = (raw.tooth_findings ?? raw.toothFindings ?? []).map((tf) => ({
    tooth: tf.tooth,
    status: tf.status as any,
    note: tf.note,
  }));
  const rawDoc = raw.doctor;
  const doctor =
    rawDoc && rawDoc.name?.trim() ? toSituationDoctorDomain(rawDoc) : undefined;
  const parsedDoctors = (raw.doctors ?? [])
    .filter((d) => d && d.name?.trim())
    .map(toSituationDoctorDomain);
  const doctors =
    parsedDoctors.length > 0 ? parsedDoctors : doctor ? [doctor] : undefined;
  return {
    xrayKey: raw.xray_key ?? raw.xrayKey,
    chartTeeth: raw.chart_teeth ?? raw.chartTeeth,
    toothFindings: findings,
    generalDiagnoses: raw.general_diagnoses ?? raw.generalDiagnoses,
    doctor: doctor ?? doctors?.[0],
    doctors,
    templateId: raw.template_id ?? raw.templateId,
  };
}
