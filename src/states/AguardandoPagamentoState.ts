import { Lead } from "../models/Lead";
import { LeadState } from "./LeadState";

export class AguardandoPagamentoState implements LeadState {
  avancar(lead: Lead) {
    lead.status = "FINALIZADO_COM_VENDA";
  }
  desistir(lead: Lead) {
    lead.status = "FINALIZADO_SEM_VENDA";
  }
}