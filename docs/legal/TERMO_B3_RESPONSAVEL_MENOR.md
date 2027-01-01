# B.3 — Termo de Adesão — Responsável Legal por Atleta Menor

**Plataforma RKT | Versão 2.2 | Vigência: 31/12/2026 | Curitiba/PR**

## Preâmbulo

O presente Termo de Adesão ("Termo") é celebrado entre:

**CONTRATADA:** **BE SMART LTDA** (nome fantasia **Omni Sistemas**), pessoa jurídica de direito privado, inscrita no CNPJ sob o nº **55.405.487/0001-84**, com sede na **Av. República Argentina, 2773 – Portão, Curitiba/PR, CEP 80610-265**, doravante denominada simplesmente "Plataforma" ou "RKT";

e

**RESPONSÁVEL:** pessoa física maior de 18 (dezoito) anos identificada no momento do aceite digital, qualificada como pai, mãe ou tutor legal do atleta menor vinculado, doravante denominada simplesmente "Responsável".

Ao concluir o fluxo de cadastro e clicar em "Li e aceito os termos", o Responsável declara ter lido, compreendido e concordado integralmente com as disposições deste Termo, regido pela **LGPD (Lei nº 13.709/2018)**, pelo **ECA Digital (Lei nº 15.211/2025)**, pelo **ECA (Lei nº 8.069/1990)**, pela **MP nº 2.200-2/2001 (art. 10, § 2º)**, pela **Lei nº 14.063/2020** e pelo **art. 107 do Código Civil**.

---

## Cláusula 1 — Objeto e Papéis LGPD

1.1 O presente Termo regula o acesso gratuito do Responsável à Plataforma RKT, exclusivamente para:
- a) cadastrar o atleta menor sob sua tutela (no fluxo autônomo) e/ou validar o convite originado por Centro de Treinamento (CT);
- b) solicitar vínculo do atleta menor com CT ou **Treinador Particular** (já que treinadores particulares são bloqueados por design de cadastrar menores);
- c) acompanhar as partidas registradas do atleta menor vinculado e gerenciar as autorizações previstas no [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md).

1.2 **Papéis LGPD:** Quando o menor está vinculado a um CT, o CT é Controlador e a BE SMART LTDA atua como Operadora (sob o Anexo I — DPA do [Contrato A.1](CONTRATO_A1_CLUBE_ACADEMIA.md)). Quando o menor é cadastrado de forma autônoma pelo Responsável (sem CT), a **BE SMART LTDA** atua como **Controladora**.

## Cláusula 2 — Supervisão Gratuita, Degustação e Planos Opcionais

2.1 A supervisão ECA Digital, gestão das autorizações granulares e consulta ao histórico de partidas do menor vinculado são **gratuitas**. Para **criar, anotar e acompanhar partidas ao vivo** do dependente menor (sempre sujeitas às travas ECA Digital: visibilidades `PUBLIC` e `CIRCLE` exigem consentimento `BROADCAST` ativo; atletas avulsos nunca podem participar de partidas `PUBLIC`), a conta conta com franquia única de **3 (três) partidas ou 30 (trinta) dias** de degustação (o que ocorrer primeiro); após o término da franquia, tais recursos exigem contratação opcional dos planos **Responsável Pro** ou **Família** (ou **promoção temporária via isenção administrativa** `grantedPlanTier`). O painel `/responsavel` disponibiliza aba **Financeiro** dedicada ao titular (contas de menores tutelados permanecem bloqueadas para cobrança com `MINOR_NO_BILLING`) e permite incluir **beneficiários maiores de 18 anos no Plano Família (`FAMILY_ADULT`)**, sem sujeitá-los à tutela parental e com ocultação de seus logs individuais de acesso no painel do titular.

2.2 **Pós-Degustação sem Assinatura (avisos in-app):** esgotada a degustação sem assinatura ativa, aplicam-se **30 dias em modo consulta** (avisos em **D+0, D+15, D+23 e D+29**, com exportação gratuita LGPD e sem congelar partidas `IN_PROGRESS`), seguidos de **carência fria (D+30 a D+60)** para recursos pagos. A supervisão ECA e as autorizações do menor permanecem acessíveis gratuitamente.

2.3 São vedadas ao Responsável as seguintes ações administrativas ou técnicas de arbitragem:
- a) criar, editar placares ou encerrar partidas oficiais em nome de terceiros;
- b) cadastrar outros atletas que não estejam sob sua tutela legal comprovada, ou cadastrar perfis administrativos de treinadores/CTs;
- c) anotar pontos ou eventos em partidas para as quais não esteja habilitado;
- d) acessar dados de atletas, treinadores ou partidas que não envolvam o menor vinculado;
- e) exercer qualquer função administrativa global na Plataforma.

2.4 O Responsável **pode** cadastrar diretamente o atleta menor sob sua tutela legal, habilitar o acesso próprio do dependente via **Link de Primeiro Acesso** (com proteção anti-takeover), **indicar/solicitar vínculo** com CT ou Treinador Particular pelo painel parental (`/responsavel`) e criar/anotar partidas envolvendo o dependente menor dentro das travas ECA Digital descritas no item 2.1.

## Cláusula 3 — Vínculo, Prazos e Monotutela Operacional

3.1 O acesso aos dados e partidas do menor depende da conclusão do fluxo de validação e outorga no [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md). No cadastro originado por CT, o convite (`GuardianInvite`) expira em **7 (sete) dias** (ficando o menor impedido de disputar novas partidas até a validação); sem validação em até **30 (trinta) dias**, os dados pré-cadastrais são permanentemente anonimizados ou expurgados.

3.2 **Monotutela Operacional e Protocolo Administrativo Cautelar:** Cada menor possui **1 (um) único responsável legal ativo** na Plataforma como limitação operacional de governança de conta (sem afastar o poder familiar civil). Em caso de **contestação documentada** (certidão de nascimento, termo de guarda ou indício de fraude cadastral), a BE SMART LTDA aplica **bloqueio preventivo imediato de `BROADCAST` e `POOL_VISIBILITY`**, condicionando a transferência/substituição da tutela à **ordem judicial OU comprovação documental inequívoca de fraude ou guarda exclusiva**, com prazo administrativo de manifestação de 5 (cinco) dias úteis.

## Cláusula 4 — Obrigações do Responsável

4.1 O Responsável compromete-se a:
- a) manter seus dados cadastrais e os do menor atualizados (nome completo, CPF de forma minimizada, e-mail e telefone/WhatsApp);
- b) comunicar à Plataforma, no prazo de 15 (quinze) dias, qualquer alteração na situação de guarda, tutela ou curatela, mediante envio de documentação comprobatória ao canal de suporte/DPO (`suporte@omni-sistemas.com`);
- c) não compartilhar suas credenciais de acesso com terceiros (**sessão única ativa entre dispositivos** via `sessionVersion`);
- d) utilizar a Plataforma exclusivamente para as finalidades previstas neste Termo.

4.2 O descumprimento de qualquer obrigação prevista nesta cláusula poderá ensejar bloqueio cautelar ou encerramento da conta do Responsável, sem prejuízo das demais medidas legais cabíveis.

## Cláusula 5 — Autorizações Granulares: Outorga e Revogação

5.1 O Responsável pode, a qualquer tempo e diretamente no painel `/responsavel`, outorgar ou revogar as **4 (quatro) autorizações granulares** detalhadas no [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md):
- **`DATA` (Obrigatória):** gestão desportiva e anotação técnica de treinos e jogos;
- **`BROADCAST` (Opcional):** transmissão externa ao vivo com pseudonimização obrigatória **`Atleta #XXXXXX`**;
- **`STATS` (Opcional):** inclusão em estatísticas agregadas ($N \ge 10$);
- **`POOL_VISIBILITY` (Opcional):** visibilidade do perfil esportivo no Pool Público de Atletas por `athleteCode` ou `nickname`, sem exposição de dados civis ou contatos.

5.2 **Revogação e Partidas em Andamento:** A revogação tem efeito imediato para partidas futuras e novos links de compartilhamento. **Para partidas já em andamento (`IN_PROGRESS`), o corte/efeito da revogação ocorre somente após o término da partida**, preservando a continuidade técnica do placar e mantendo o pseudônimo `Atleta #XXXXXX` para espectadores externos.

5.3 A revogação não retroage a registros históricos de partidas já finalizadas, que são preservados de forma anonimizada nos termos da [Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md) e da [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md).

## Cláusula 6 — Visibilidade de Dados e Notas de Áudio

6.1 **Grupo Diretamente Envolvido na Partida:** O Responsável com conta validada, os gestores/treinadores do CT envolvido, treinadores vinculados, atletas em quadra e o **Anotador quando integrar o grupo diretamente envolvido na partida** visualizam o nome civil completo do atleta menor.

6.2 **Espectadores, Links Públicos e Anotadores Externos:** Qualquer pessoa fora do grupo diretamente envolvido na partida visualiza **exclusivamente o pseudônimo aleatório estável por partida `Atleta #XXXXXX`** (6 dígitos hexadecimais gerados via HMAC-SHA256 sobre o par partida/atleta — **nunca iniciais**, nem documentos, contatos ou áudios).

6.3 **Notas de Áudio (`clearAudioNote`):** Notas de áudio gravadas pelo anotador ficam armazenadas em área restrita (PostgreSQL/Neon), **sem processamento biométrico** e **nunca são transmitidas a espectadores**. O Responsável tem direito expresso de solicitar a **exclusão pontual de notas de áudio ou comentários (`clearAudioNote`)** a qualquer tempo, sendo os áudios descartados na anonimização da conta.

## Cláusula 7 — Emancipação aos 18 Anos, Encerramento e Retenção

7.1 **Desvinculação e Encerramento da Conta do Responsável:**
- a) **Maioridade (idade ≥ 18 anos):** no dia do aniversário de 18 anos do jovem, o vínculo de tutela é encerrado automaticamente (`status = EMANCIPATED`) e **os poderes parentais cessam de imediato**, evitando acesso indevido após a maioridade. Nos 30 (trinta) dias anteriores, a Plataforma exibe **aviso administrativo** sobre a transição (sem prolongar poderes parentais);
- b) quando todos os atletas menores vinculados tiverem seus cadastros encerrados/anonimizados;
- c) por solicitação *self-service* do próprio Responsável (com **carência de arrependimento de 7 dias**, `deletionScheduledFor`), mediante **handoff obrigatório prévio** de quaisquer atletas menores ainda sob tutela antes da efetivação, ou pelo suporte (`suporte@omni-sistemas.com`).

7.2 **Retenção Harmonizada:**
- a) **Dados civis após encerramento:** anonimizados irreversivelmente em até **30 (trinta) dias** (com descarte das notas de áudio vinculadas);
- b) **Histórico técnico de partidas:** permanente e **anonimizado** (sem dados civis nem voz);
- c) **Registros probatórios de tutela, consentimento e `AuditLog`:** mantidos por **5 (cinco) anos contados da maioridade (18 anos) ou do encerramento do vínculo** (arts. 27 CDC e 206, § 5º, I CC), **sem implicar exclusão de conta emancipada ativa**.

## Cláusula 8 — Responsabilidade

8.1 A veracidade dos dados civis e da declaração de parentesco/tutela informados pelo Responsável no cadastro do atleta menor ou na validação do convite é de sua responsabilidade, respondendo civil e administrativamente por informações falsas ou desatualizadas.

8.2 A Plataforma não se responsabiliza por falhas decorrentes de compartilhamento de credenciais pelo Responsável, ressalvada a responsabilidade legal por falhas de segurança ou vícios imputáveis ao próprio sistema.

## Cláusula 9 — Privacidade e Documentos Vinculados

9.1 O presente Termo é complementado pelos seguintes documentos, incorporados por referência:
- a) [Termo de Uso da Plataforma](TERMOS_DE_USO.md);
- b) [Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md);
- c) [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md);
- d) [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md).

9.2 Em caso de conflito, prevalece o documento mais específico para a proteção do menor.

## Cláusula 10 — Alterações deste Termo

10.1 A Plataforma poderá alterar este Termo mediante aviso em destaque na Plataforma (e/ou por e-mail quando habilitado) com antecedência mínima de **15 (quinze) dias** antes da entrada em vigor.

10.2 **Re-aceite Expresso:** Alterações substanciais que afetem bases legais, consentimentos de menores ou direitos de titulares **exigirão novo aceite expresso** antes da continuidade do uso — vedado aceite tácito.

10.3 Caso não concorde com as alterações substanciais, o Responsável poderá encerrar sua conta sem ônus, nos termos da Cláusula 7.

## Cláusula 11 — Foro

11.1 Para dirimir quaisquer litígios decorrentes deste Termo, fica eleito o foro do domicílio do Responsável, nos termos do **art. 101, inciso I, do Código de Defesa do Consumidor (Lei nº 8.078/1990)**.

## Aceite Digital

Ao clicar em "Li e aceito os termos", o Responsável declara:
- ter lido e compreendido integralmente este Termo e os documentos vinculados ([Termo de Uso](TERMOS_DE_USO.md), [Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md), [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md) e [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md));
- ser maior de 18 (dezoito) anos e possuir plena capacidade civil;
- ser pai, mãe ou tutor legal do atleta menor indicado no cadastro;
- que todas as informações fornecidas são verdadeiras e atualizadas.

Aceite registrado com identificador opaco, versão (`2.2`), hash SHA-256 do conteúdo (`contentHash`), IP ofuscado e timestamp UTC pelo sistema da Plataforma RKT.

---

## Histórico de Alterações

- **Versão 2.2 (31/12/2026 — pendente de revisão jurídica formal e sincronização em `src/core/legal/`):** Atualização para refletir implementações em produção até `HEAD a7d58a3b`: **beneficiários maiores de 18 anos no Plano Família (`FAMILY_ADULT`)**, promoção temporária via isenção administrativa (`grantedPlanTier`), aba **Financeiro** dedicada (bloqueada para contas de menores `MINOR_NO_BILLING`), **Link de Primeiro Acesso** para dependentes com proteção anti-takeover, **handoff obrigatório de menores** na carência de 7 dias de encerramento *self-service*, degustação unificada (**3 partidas ou 30 dias**) e **sessão única ativa** (`sessionVersion`).
- **Nota de esclarecimento (24/12/2026):** Corrigida a numeração duplicada (`2.3` → `2.4`) e explicitadas as travas ECA Digital aplicáveis à criação/anotação de partidas pelo Responsável para o dependente menor (`PUBLIC`/`CIRCLE` exigem consentimento `BROADCAST` ativo; atleta avulso nunca em `PUBLIC`).
- **Versão 2.1 (19/12/2026):** Preenchimento completo de **BE SMART LTDA** (*Omni Sistemas*), CNPJ `55.405.487/0001-84` e endereço (`CEP 80610-265`); inclusão de `TERMOS_DE_USO.md` e papéis LGPD; correção da contradição de 2.2(b) (permitindo cadastro do menor pelo Responsável e solicitação de vínculo a CT/Treinador Particular); unificação do prazo de validação em **7/30 dias** (em vez de 72h); protocolo administrativo cautelar de monotutela; inclusão da tríade + `POOL_VISIBILITY`; substituição de iniciais por **`Atleta #XXXXXX`** e regra do Anotador; revogação com efeito pós-partida `IN_PROGRESS`; notas de áudio e `clearAudioNote`; emancipação imediata aos 18 anos com aviso administrativo de 30 dias (sem apagar conta emancipada ativa aos 23 anos); retenção harmonizada; re-aceite expresso (sem aceite tácito); links `.md` reais e evidência de aceite com SHA-256 e IP ofuscado.
- **Versão 1.0:** Versão inicial.

*Versão 2.2 — 31/12/2026 · BE SMART LTDA (Omni Sistemas) — Plataforma RKT — Curitiba/PR*
