De forma resumida, o código segue uma estrutura de hierarquia clara de responsabilidades:

### 1. LeadFacade

O LeadFacade age como se fosse um gerente da loja, o server.ts não precisa saber como a Lead é validade ou como as regras do negócio funcionam, tudo que ele faz é um simples "Crie uma lead" ou "Avance esta lead". O que faz é simplesmente centralizar o estado (o array de leads) e a orquestração dos outros padrões.

Na linha 8 (private leads: Lead[] = []) é definido o armazenamento em memória. Como está dentro da Facade, nenhuma outra parte do sistema mexe diretamente nesse array, o que evita os dados de corromperem.

Na linha 33 (const state = getState(lead.stage, lead.status)), a Facade delega a inteligência. Ela não sabe como avança a lead, apenas pede o manual de instruções (o estado) correto.

Na linha 34 (state.avancar(lead)) é a que executa a transição. A facade não sabe se vai mudar o stage ou o status, só confia no objeto de estado.

Na linha 36 (this.subject.notify(lead);) que depois da mudança, a Facade avisa o sistema de notificações, note que a mesma não sabe que está ouvindo, ou seja, pode ser tanto um log, um e-mail, ou nada.

### 2. LeadFactory

O objetivo daqui é centralizar a "receita" de criar uma lead. Ao invés de jogar new Lead() por todo lado, se usa um único ponto que garante essa integridade dos dados. Listando o que faz, garante que nenhuma lead apareça errada, validando se a origem é permitida e já entrega o objeto com o status aberto e o stage como contato_inicial.

No arquivo leadFactory, na linha 5 (const origensValidas: LeadSource[], etc): É o que define o contrato do negócio, se por algum motivo o canal não estiver na lista, a lead nem chega a ser instanciada.

Na linha 7 (if(!origensValidas) etc): Implementa a regra do negócio de "apenas origens válidas". Se falhar, dá um erro que impede a criação de lixo no sistema.

No return new Lead da linha 11, garante que o requisito funcional de que toda lead deve nascer com esses estados específicos, não importa o que venha no corpo da requisição HTTP.

### 3. Os states

Ao invés de um if/else gigante pra decidir o que acontece em cada estágio, é atribuído pra classes específicas no lugar. A função getState olha pro estado atual da Lead e decide qual "manual de instruções" (classe de estado) a usar, e se a lead estiver no AguardandoRespostaState por exemplo, o método avancar() sabe que o passo seguinte é o aguardando_pagamento. O FinalizadoState é um beco sem saída em comparação, se alguém tentar avançar com a venda já concluída, lança o erro, o que impede mudanças incoerentes.

O arquivo getstate.ts funciona como se fosse o seletor, se o status for "finalizado", retorna o FinalizadoState na hora, bloqueando todas ações posteriores.

O método avancar(lead) em alguns arquivosState como o AguardandoRespostaState altera o stage para o próximo nível, que no exemplo seria aguardando_pagamento. A lógica é simples, o estado A sabe que o próximo é o B.

Já o método avancar() em FinalizadoState só tem um throw new Error, o que cumpre a regra do negócio de que uma lead finalizada não pode avançar mais, isso sem precisar de uns 20 if no meio do código.

### 4. Observer

O observer age sempre que uma negociação evolui, a Facade ela avisa o LeadSubject. O que ocorre é que o LeadSubject tem uma lista de interessados (observers) e o LogObserver por enquanto apenas printa isso no console, desse jeito, caso necessário possa colocar arquivos como EmailObserver ou SMSObserver sem precisar mexer em uma linha da lógica de estados.

A classe LeadSubject mantém a lista de interessados (observers). O método notify(lead) percorre na lista e chama o update de cada um.

A interface Observer é a que define o contrato. Qualquer classe que tenha o método update(lead) pode ser um observador do sistema.

A classe LogObserver é a implementação real. Na linha 6 do console.log, ela executa a ação do registro. Se quiser trocar o console por um arquivo de texto ou banco de dados no futuro, basta crir uma nova classe que implemente a interface e adicionar no construtor da Facade.

### 5. Finalização sem venda

Em qualquer momento, o cliente pode interromper a negociação, garantindo que o status final demonstre que teve um encerramento sem venda.

No arquivo LeadState.ts, há um método chamado desistir(). Isso obriga cada estágio da negociação a saber lidar com um cliente que deseja parar o processo.

Diferente do avancar() que move a lead pro próximo degrau, o método desistir() age como uma saída de emergência. Na implementação, ele simplesmente altera o lead.status = "FINALIZADO_SEM_VENDA".

O objeto de estado tem uma autoridade total pra dizer que a negociação foi um fracasso, desde o contato inicial até a espera pelo pagamento.

Porém, diferente dos demais arquivos state, no FinalizadoState.ts funciona igualmente ao método avançar, lançará um erro sempre que a lead estiver finalizada. Isso cumpre a regra de negócio de que uma lead finalizada não pode sofrer novas alterações, impedindo uma "desistência" de uma venda já concluída.

Na LeadFacade.ts:
A Facade ganha o método desistir(id). Ela repete o comportamento maestro:

Localiza a lead.

Pede ao getState() o manual de instruções atual.

Ao invés de comandar "Avance", ela comanda "Desiste".

Notifica os Observers (LogObserver) da mesma forma, para que o sistema registre que a negociação foi encerrada.

De forma resumida sobre como funciona o fluxo de execução:

Quando chega um PATCH em /leads/:id/avancar:

1. Server chama facade.avancar(id).

2. Facade busca a lead no array.

3. Facade chama getState() para descobrir em qual estágio a lead está.

4. O State retornado executa a lógica de mudança (ex: muda de proposta para aguardando resposta).

5. Facade chama o Subject para notificar a mudança.

6. O LogObserver recebe a notificação e imprime o resultado.

7. A resposta é enviada ao usuário.

Quando chega um PATCH em /leads/:id/desistir:

1.Server chama facade.desistir(id).

2.Facade encontra a lead no array em memória.

3.Facade chama getState() para identificar o estado atual (ex: estava em AGUARDANDO_PAGAMENTO).

4.O State correspondente executa a lógica de desistência: define o status como FINALIZADO_SEM_VENDA.

5.Facade aciona o Subject para notificar que a lead mudou.

6.O LogObserver registra no console o novo status de encerramento.

7.O sistema retorna a lead atualizada para o usuário, agora com o status de "venda não realizada".
