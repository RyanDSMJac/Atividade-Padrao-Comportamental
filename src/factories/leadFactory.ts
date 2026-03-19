import { Lead, LeadSource } from "../models/Lead";

export class LeadFactory {
  static create(data: any): Lead {
    const origensValidas: LeadSource[] = ["VISITA", "TELEFONE", "WHATSAPP", "INSTAGRAM"];
    
    if (!origensValidas.includes(data.origem)) {
      throw new Error(`Origem inválida. Use: ${origensValidas.join(", ")}`);
    }

    return new Lead({
      nome: data.nome,
      telefone: data.telefone,
      origem: data.origem,
      veiculo: data.veiculo,
      stage: "CONTATO_INICIAL",
      status: "ABERTO",
    });
  }
}