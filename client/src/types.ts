export type Vehicle = {
  vehicle_id: number;
  vehicle_type: string;
  plate_number: string;
  route_name: string;
  created_at: string;
};
export type VehicleInput = {
  vehicle_type: string;
  plate_number: string;
  route_name: string;
};

export type Item = {
  item_id: number;
  vehicle_id: number;
  report_type: 'lost' | 'found';
  item_name: string;
  category: string;
  description: string;
  image_url?: string;
  reporter_name: string;
  reporter_contact: string;
  item_status: 'open' | 'claimed';
  date_reported: string;
};

export type ItemInput = {
  vehicle_id: number;
  report_type: 'lost' | 'found';
  item_name: string;
  category: string;
  description: string;
  image_url?: string;
  reporter_name: string;
  reporter_contact: string;
  item_status: 'open' | 'claimed';
  date_reported: string;
};

export type Claim = {
  claim_id: number;
  item_id: number;
  claimant_name: string;
  claimant_contact: string;
  proof_description: string;
  claim_status: 'pending' | 'approved' | 'rejected';
  date_claimed: string;
};

export type ClaimInput = {
  item_id: number;
  claimant_name: string;
  claimant_contact: string;
  proof_description: string;
  claim_status: 'pending' | 'approved' | 'rejected';
};