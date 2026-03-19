import { Lead } from "../models/Lead";
import { LeadState } from "./LeadState";

export class AguardandoRespostaState implements LeadState {
  avancar(lead: Lead) {
    lead.stage = "AGUARDANDO_PAGAMENTO";
  }
  desistir(lead: Lead) {
    lead.status = "FINALIZADO_SEM_VENDA";
  }
}