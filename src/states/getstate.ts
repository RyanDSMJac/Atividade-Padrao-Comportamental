import { LeadStage, LeadStatus } from "../models/Lead";
import { ContatoInicialState } from "./contatoinicialstate";
import { EnviouPropostaState } from "./envioupropostaState";
import { AguardandoRespostaState } from "./AguardandoRespostaState";
import { AguardandoPagamentoState } from "./AguardandoPagamentoState";
import { FinalizadoState } from "./FinalizadoState";

export function getState(stage: LeadStage, status: LeadStatus) {
  if (status === "FINALIZADO_COM_VENDA" || status === "FINALIZADO_SEM_VENDA") {
    return new FinalizadoState();
  }

  switch (stage) {
    case "CONTATO_INICIAL":
      return new ContatoInicialState();
    case "ENVIOU_PROPOSTA":
      return new EnviouPropostaState();
    case "AGUARDANDO_RESPOSTA":
      return new AguardandoRespostaState();
    case "AGUARDANDO_PAGAMENTO":
      return new AguardandoPagamentoState();
    default:
      return new FinalizadoState();
  }
}