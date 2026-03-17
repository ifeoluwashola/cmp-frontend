export interface InfrastructureResource {
    id: string;
    organization_id: string;
    environment_id: string;
    provider_resource_id: string;
    resource_type: string;
    attributes: Record<string, any>;
    status: string;
    last_audited_at?: string;
    created_at: string;
    updated_at: string;
}

export interface CostSummary {
    service_category: string;
    total_amount: string;
    currency: string;
}

export interface Deployment {
  id: string;
  environment_id: string;
  module_name: string;
  status: string;
  job_id: string;
  created_at: string;
}
