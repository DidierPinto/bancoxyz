export interface TransferRequest {
  value: number;
  currency: string;
  payeerDocument: string;
  transferDate: string;
}

export interface TransferResponse {
  status: 'success' | 'error';
}

export interface TransferRecord {
  value: number;
  date: string;
  currency: string;
  payeer: { document: string; name: string };
  status: 'completed' | 'scheduled' | 'failed';
  failureReason?: string;
}
