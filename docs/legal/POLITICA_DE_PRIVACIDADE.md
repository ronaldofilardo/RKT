# Política de Privacidade Geral — RKT

Versão 2.2 · Vigência a partir de 31/12/2026 · Atualizada em 31/12/2026

## Resumo em um minuto

- O RKT é uma plataforma para anotação em tempo real, acompanhamento e análise estatística de partidas de tênis, operada por **BE SMART LTDA** (nome fantasia **Omni Sistemas**, CNPJ nº 55.405.487/0001-84).
- Guardamos dados de cadastro da sua conta, informações de atletas (nome, CPF de forma minimizada e data de nascimento), ações e estatísticas das partidas, comentários e, opcionalmente, notas de áudio gravadas pelo anotador (armazenadas no banco de dados relacional, sem biometria).
- Não coletamos biometria, imagens, vídeos, geolocalização contínua nem dados de saúde.
- **Centros de Treinamento (CTs):** são os **Controladores** dos dados dos atletas vinculados que cadastram institucionalmente. O RKT atua como **Operador** (sob o Anexo I — DPA do Contrato A.1) e como **Controlador Autônomo** exclusivamente para contas de usuário, faturamento, segurança/auditoria e estatísticas agregadas e anonimizadas ($N \ge 10$).
- **Treinadores Particulares / Autônomos:** não realizam cadastro de atletas menores de 18 anos (**bloqueio por design**). Menores participam via CT ou cadastro direto pelo responsável legal, que pode solicitar vínculo ao treinador.
- Atletas menores de idade operam sob **monotutela operacional** (1 único responsável legal ativo, com protocolo administrativo cautelar em disputas documentadas), com autorizações específicas para operação esportiva (`DATA`), transmissão externa com pseudonimização obrigatória (`BROADCAST`), estatísticas analíticas ($N \ge 10$, `STATS`) e visibilidade opcional no Pool Público (`POOL_VISIBILITY`).
- Para espectadores, links públicos e anotadores fora do grupo diretamente envolvido na partida, o nome de atletas menores é **obrigatoriamente substituído por `Atleta #XXXXXX`** (6 dígitos hexadecimais, estável por partida — nunca iniciais).
- Para exercer seus direitos de titular ou solicitar exclusão pontual de dados, fale com nosso Encarregado pelo e-mail: **suporte@omni-sistemas.com** (*Omni Sistemas* é o nome fantasia da *BE SMART LTDA*).

---

## 1. Quem somos e quais são os papéis

1.1. O RKT é operado por **BE SMART LTDA** (nome fantasia **Omni Sistemas**), pessoa jurídica de direito privado inscrita no CNPJ sob o nº **55.405.487/0001-84**, com sede na **Av. República Argentina, 2773 – Portão, Curitiba/PR, CEP 80610-265** (“RKT”, “nós”).

1.2. De acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD), os papéis de tratamento no ecossistema RKT são definidos conforme a finalidade e a relação jurídica:

| Situação | Controlador | Papel do RKT |
| :--- | :--- | :--- |
| **Cadastro de atletas institucionais e partidas por um CT** | **Centro de Treinamento / Clube** (regido pelo [Contrato A.1](CONTRATO_A1_CLUBE_ACADEMIA.md) e Anexo I — DPA) | **Operador**: trata os dados sob as instruções documentadas do CT |
| **Cadastro de atletas adultos por Treinador Particular** | **Treinador Particular** (regido pelo [Termo B.1](TERMO_B1_TREINADOR_PARTICULAR.md)) | **Operador**: armazena e disponibiliza ferramentas técnicas de anotação desportiva |
| **Atleta Independente, Responsável Legal Autônomo (incl. menor sem CT) e Anotador** | **BE SMART LTDA (RKT)** (regido pelos Termos [B.2](TERMO_B2_ATLETA_INDEPENDENTE.md), [B.3](TERMO_B3_RESPONSAVEL_MENOR.md) e [B.4](TERMO_B4_ANOTADOR.md)) | **Controlador**: o titular ou responsável exerce seus direitos diretamente com o RKT |
| **Conta de usuário, faturamento, segurança, credenciais e auditoria** | **BE SMART LTDA (RKT)** | **Controlador Autônomo**: gerencia autenticação, cobrança, controle de acessos e integridade técnica (`AuditLog`) |
| **Estatísticas globais e melhoria contínua da plataforma** | **BE SMART LTDA (RKT)** | **Controlador Autônomo**: realiza anonimização e agregação estatística ($N \ge 10$), deixando os dados de ser pessoais após anonimização irreversível (Art. 12 da LGPD) |

1.3. O CT contratante e o Treinador Particular (em relação aos seus atletas adultos) são responsáveis por informar os titulares, definir a base legal adequada e garantir a legitimidade da inserção dos dados na plataforma, respondendo por descumprimentos de suas obrigações como Controladores.

1.4. **Encarregado pelo Tratamento de Dados Pessoais (DPO):**  
- **Controladora / Operadora:** BE SMART LTDA (nome fantasia: Omni Sistemas)  
- **Identificação do Encarregado:** Encarregado de Proteção de Dados designado pela BE SMART LTDA (a publicação nominal e o canal dedicado constam no roadmap de governança conforme a Resolução CD/ANPD nº 18/2024)  
- **Canal de Atendimento Atual (Suporte e DPO):** **suporte@omni-sistemas.com**  
*(Atendimento em conformidade com o art. 41 da LGPD e regulamentações da ANPD).*

1.5. **Documentos Vinculados:** Esta Política integra um conjunto único com:
- [Termo de Uso da Plataforma](TERMOS_DE_USO.md);
- [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md);
- [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md);
- [Contrato A.1 — Clube/Academia (com DPA)](CONTRATO_A1_CLUBE_ACADEMIA.md) e Termos [B.1](TERMO_B1_TREINADOR_PARTICULAR.md), [B.2](TERMO_B2_ATLETA_INDEPENDENTE.md), [B.3](TERMO_B3_RESPONSAVEL_MENOR.md) e [B.4](TERMO_B4_ANOTADOR.md).

---

## 2. Dados que tratamos

2.1. Tratamos as seguintes categorias de dados pessoais:

| Categoria | Dados Pessoais Tratados | Origem da Coleta |
| :--- | :--- | :--- |
| **Conta de usuário** | Identificador interno opaco (`cuid()`), nome, e-mail, CPF (minimizado para login alternativo e prevenção de duplicidade — **não é chave primária**), hash irreversível de senha, perfil de acesso, clube vinculado, timestamps de criação e último acesso | Do próprio titular ou do CT que emitiu o convite |
| **Cadastro de atleta** | Identificador interno opaco (`cuid()`), nome civil, CPF (armazenado com `cpfHash` HMAC-SHA256 e ofuscação `cpfLast2` quando aplicável), data de nascimento, gênero/sexo, e-mail (opcional), clube/CT, cidade, UF, mão dominante, tipo de backhand, rankings, código público (`athleteCode`), apelido público opcional (`nickname`) e status no pool (`poolVisible`) | Informado pelo atleta, seu responsável legal ou pelo CT |
| **Dados de partidas e telemetria desportiva** | Placar, games, sets, tiebreaks, ações técnicas do ponto (sacador, tipo de golpe, erros, winners, pique na quadra), histórico de correções de placar, comentários textuais e notas de áudio gravadas pelo anotador | Registrado em tempo real pelos anotadores e usuários autorizados em quadra |
| **Notas de áudio** | Gravações de voz de curta duração gravadas pelo anotador para descrever jogadas ou notas técnicas do ponto (armazenadas em campo binário no banco PostgreSQL/Neon) | Captado pelo microfone do dispositivo do anotador durante a partida |
| **Responsáveis por menores** | Nome completo, CPF, e-mail, data de nascimento, telefone / WhatsApp com DDD, grau de parentesco e registros auditáveis de aceite e outorga de consentimento | Informado pelo responsável no processo de validação de tutela ou pré-cadastrado pelo CT |
| **Faturamento e cobrança** | Dados cadastrais de cobrança, histórico de faturas, status de assinatura e eventos de pagamento (processados via **Asaas**) | Fornecido pelo contratante no fluxo de assinatura paga |
| **Acompanhamento de partidas** | Vínculo do espectador (convite autenticado ou link público), horário de conexão e telemetria da sessão | Coletado automaticamente do dispositivo espectador |
| **Segurança e auditoria** | Endereço IP ofuscado/hash, timestamps de requisições, tentativas de login (`ipHash` e `cpfHash`), logs de auditoria imutáveis de ações sensíveis (`AuditLog`, `TermsAcceptance`, `ConsentEvent`) | Gerado automaticamente pela infraestrutura do sistema |

2.2. **Dados Sensíveis e Biometria:** Não coletamos dados biométricos, imagens faciais, vídeos de quadra, geolocalização contínua nem dados sensíveis de saúde, convicção religiosa, filiação política ou dados genéticos. As notas de áudio capturam unicamente a voz do anotador como anotação do lance e **não são submetidas a qualquer processamento de reconhecimento biométrico vocal ou perfilamento comportamental**.

2.3. **Prevenção em Campos Livres e Notas de Áudio:** Solicitamos aos anotadores e usuários que não incluam dados médicos ou de saúde (como diagnósticos detalhados de lesões) nos comentários ou notas de voz. Caso um registro contenha informações sensíveis por equívoco, o titular ou responsável poderá requerer a **exclusão pontual da nota de áudio ou do comentário (`clearAudioNote`)**, mantendo a integridade estritamente desportiva da pontuação da partida.

2.4. **Pool Público de Atletas (`POOL_VISIBILITY` / Pool `"Outros"`):** Novos cadastros de **atletas adultos (18+) não-provisionais** nascem com visibilidade ativa no Pool (`poolVisible = true` por padrão), com **direito de opt-out imediato** nas configurações da conta (`Dados Pessoais`). Atletas **menores de 18 anos** permanecem em **opt-in estrito** pelo responsável legal (`poolVisible = false` por padrão) e, mesmo quando exibidos no pool `"Outros"`, são **sempre pseudonimizados** (sem nome civil nem clube). A localização ocorre por código único (`athleteCode`) ou apelido (`nickname`), sem exposição pública de documentos ou dados de contato civil.

2.5. **Beneficiários Maiores de 18 Anos no Plano Família (`FAMILY_ADULT`):** Familiares adultos incluídos pelo titular em um Plano Família não estão sujeitos à tutela ECA de menor; o titular **não visualiza logs individuais de acesso** do beneficiário adulto no painel `Acessos`.

---

## 3. Para que usamos os dados e em que base legal

3.1. O tratamento de dados pessoais no RKT é estritamente fundamentado nas hipóteses autorizativas da LGPD e nas diretrizes do **ECA Digital (Lei nº 15.211/2025)** e do **Enunciado CD/ANPD nº 1/2023**:

| Finalidade | Base Legal (LGPD) | Salvaguarda Aplicada |
| :--- | :--- | :--- |
| **Criar e administrar contas, autenticar usuários e viabilizar o uso do app** | Execução de contrato (art. 7º, V) | Identificadores opacos (`cuid()`), senhas em hash irreversível e sessões invalidadas remotamente (`sessionVersion`) |
| **Cobrança, faturamento e gestão de assinaturas pagas** | Execução de contrato (art. 7º, V) e Obrigação legal/fiscal (art. 7º, II) | Processamento via Asaas; guarda fiscal por 5 anos |
| **Registrar, computar pontos e armazenar o histórico desportivo de adultos** | Execução de contrato (art. 7º, V) ou Legítimo interesse (art. 7º, IX) | Isolamento rigoroso multi-tenant entre CTs; controle de perfis de acesso (RBAC) |
| **Tratamento de dados de atletas menores de 18 anos (`DATA`)** | Consentimento específico e destacado do responsável (art. 14, § 1º) no melhor interesse do menor (art. 14, *caput*) | Validação via fluxo de tutela; bloqueio de operação desportiva sem autorização prévia ativa (sem uso de legítimo interesse como atalho) |
| **Transmissão e compartilhamento de partidas para espectadores (`BROADCAST`)** | Legítimo interesse com direito de oposição para adultos (art. 7º, IX); Consentimento específico do responsável para menores (art. 14, § 1º) | **Pseudonimização obrigatória para menores (`Atleta #XXXXXX`)** para qualquer espectador, link público ou anotador fora do grupo da partida |
| **Visibilidade no Pool Público de Atletas (`POOL_VISIBILITY`)** | Legítimo interesse com opt-out para adultos 18+ não-provisionais (art. 7º, IX); Consentimento específico do responsável para menores (art. 14, § 1º) | Adultos: `poolVisible = true` por padrão com opt-out imediato; Menores: opt-in estrito (*privacy by default*) e pseudonimização obrigatória no pool `"Outros"` |
| **Inclusão em pool estatístico e anonimização para métricas agregadas (`STATS`)** | Legítimo interesse (art. 7º, IX) na etapa prévia de agregação/anonimização para adultos; Consentimento específico do responsável (art. 14, § 1º) para menores. *Após anonimização irreversível, os dados deixam de ser pessoais (art. 12 LGPD).* | Amostra mínima de segurança ($N \ge 10$ jogos/atletas); impossibilidade de reidentificação individual |
| **Segurança cibernética, prevenção a fraudes e auditoria de ações** | Legítimo interesse (art. 7º, IX) e Cumprimento de obrigação legal (art. 7º, II) | Logs imutáveis em auditoria (`AuditLog`); rate limiting contra força bruta |
| **Guarda obrigatória de registros de acesso a aplicações** | Cumprimento de obrigação legal (art. 7º, II; Marco Civil da Internet, art. 15) | Retenção segura de registros de IP ofuscado, data e hora pelo prazo mínimo de 6 meses |
| **Atendimento a direitos dos titulares e defesa jurídica** | Obrigação legal (art. 7º, II) e Exercício regular de direitos em processo (art. 7º, VI) | Histórico de manifestações, aceite com SHA-256 e logs de consentimento |

3.2. **Compromisso de Não Comercialização:** O RKT não vende, não aluga, não compartilha dados pessoais com corretores de dados (*data brokers*) e não utiliza informações da plataforma para publicidade comportamental de terceiros.

3.3. **Decisões Automatizadas:** A plataforma gera estatísticas puramente desportivas a partir dos pontos anotados em quadra. Não realizamos tomadas de decisão unicamente automatizadas que produzam efeitos jurídicos ou que afetem de forma relevante os direitos dos titulares (Art. 20 da LGPD).

---

## 4. Compartilhamento e Acesso a Dados

4.1. **Círculo Restrito da Partida:** Os nomes civis completos de atletas (incluindo menores) são visíveis apenas para quem integra o grupo diretamente envolvido na partida: gestores e treinadores do CT envolvido, treinadores com vínculo ativo, responsável legal, atletas em quadra e o **Anotador quando integrante do grupo diretamente envolvido na partida**.

4.2. **Espectadores, Links Públicos e Anotadores Externos:** Usuários fora do grupo diretamente envolvido na partida visualizam apenas placar, games e telemetria da partida.
- **Proteção Absoluta de Menores:** O nome civil de qualquer atleta menor de idade é **obrigatoriamente substituído por um pseudônimo aleatório e estável por partida: `Atleta #XXXXXX`** (6 dígitos hexadecimais gerados via HMAC-SHA256 sobre o par partida/atleta — **nunca iniciais**).
- CPF, e-mail, telefones e notas de áudio **nunca** são transmitidos ou disponibilizados para espectadores ou links compartilhados.

4.3. **Acesso do Suporte Operacional:** O acesso da equipe técnica do RKT a dados sob custódia de CTs é de exceção, submetido a aprovação prévia, justificado formalmente e registrado em log de auditoria (`SupportAccessRequest`).

4.4. **Provedores de Infraestrutura e Subprocessadores:** Operamos com os seguintes subprocessadores principais:
- **Vercel Inc.:** Hospedagem, distribuição de conteúdo (CDN) e execução da aplicação web.
- **Neon Inc.:** Banco de dados relacional PostgreSQL gerenciado (servidores na região de São Paulo/Brasil, onde residem os dados estruturados e os binários das notas de áudio — **não utilizamos storage externo para áudios**).
- **Asaas Gestão Financeira Instituição de Pagamento S.A.:** Processamento de cobranças, faturas e gestão de pagamentos dos planos contratados.
- **E-mail e Mensageria:** Atualmente a Plataforma **não possui provedor automático de e-mail transacional integrado**; convites e notificações ocorrem diretamente na interface da Plataforma e/ou por links manuais compartilháveis (ex.: WhatsApp). Caso um provedor de e-mail/mensageria venha a ser integrado, esta Política será atualizada previamente.

4.5. **Requisições de Autoridades:** Compartilharemos dados pessoais estritamente quando compelidos por lei, decisão judicial ou ordem formal de autoridade pública competente, no limite estrito do que for exigido.

---

## 5. Transferência Internacional de Dados

5.1. Determinados serviços de infraestrutura técnica em nuvem (como a **Vercel Inc.** e eventuais rotas de suporte/operação da **Neon Inc.**) podem processar dados ou rotear tráfego em servidores localizados fora do território brasileiro (ex.: Estados Unidos). O processamento financeiro via **Asaas** ocorre prioritariamente em território nacional.

5.2. Toda transferência internacional observa rigorosamente o Art. 33 da LGPD e a Resolução CD/ANPD nº 19/2024, mediante celebração de acordos de tratamento de dados (*Data Processing Agreements*) contendo cláusulas-padrão contratuais, criptografia em trânsito (TLS) e salvaguardas equivalentes de segurança e confidencialidade.

---

## 6. Retenção e Ciclo de Vida dos Dados

6.1. Retemos os dados pessoais apenas pelo período necessário para atingir as finalidades para as quais foram coletados ou para satisfazer exigências legais e regulatórias:

| Categoria do Dado | Período de Retenção | Destinação ao Fim do Período |
| :--- | :--- | :--- |
| **Dados civis da conta de usuário** | Enquanto ativa; **carência de arrependimento de 7 dias** no encerramento *self-service* (`deletionRequestedAt`/`deletionScheduledFor`) e anonimização em **até 30 dias** após efetivação | Anonimização irreversível dos dados civis (ex-atletas de CT permanecem listados na aba somente leitura *Atletas encerrados* com mascaramento LGPD) |
| **Histórico técnico de partidas** | Permanente na base do CT/Plataforma para integridade desportiva dos adversários | Sem dados civis nem voz após anonimização da conta |
| **Notas de áudio de partidas** | Vinculadas à partida enquanto a conta estiver ativa ou até exclusão pontual (`clearAudioNote`) | **Descartadas na anonimização da conta** (sem retenção perpétua de voz) |
| **Logs de acesso à aplicação** | Mínimo de **6 meses** (Marco Civil da Internet, art. 15) | Expurgo automático programado |
| **Tentativas de login (`ipHash` / `cpfHash`)** | **90 dias** | Expurgo seguro |
| **Registros probatórios de aceite, tutela, consentimento e `AuditLog`** | **5 (cinco) anos** (arts. 27 CDC e 206, § 5º, I CC). Para menores: **5 (cinco) anos contados da maioridade (18 anos) ou do encerramento do vínculo** | Arquivo probatório restrito; **não implica exclusão de conta emancipada ativa** |
| **Dados fiscais e de faturamento** | **5 (cinco) anos** (obrigação tributária/CTN) | Descarte seguro após prazo legal |
| **Cadastro provisório de menor sem validação** | Convite expira em **7 dias** (bloqueio); sem validação em **30 dias**, dados pré-cadastrais são anonimizados/expurgados | Eliminação e expurgo definitivo |
| **Cópias de segurança (backups)** | Até **90 dias** após geração do backup rotativo | Sobrescrita automática |

6.2. **Anonimização Irreversível:** Ao atender pedidos de eliminação ou ao término dos prazos, os dados civis (nome, CPF, contatos) são anonimizados nos termos do Art. 16 da LGPD, preservando-se apenas a estatística neutra das partidas de terceiros.

---

## 7. Seus Direitos como Titular de Dados

7.1. Em conformidade com o Art. 18 da LGPD, você (ou seu responsável legal) pode requerer a qualquer momento:
1. **Confirmação e Acesso:** Saber se tratamos seus dados e solicitar cópia estruturada;
2. **Correção:** Retificar dados incompletos, inexatos ou desatualizados;
3. **Anonimização, Bloqueio ou Eliminação:** De dados excessivos, desnecessários ou tratados em desconformidade com a LGPD;
4. **Portabilidade:** Obter relatório estruturado dos seus dados desportivos;
5. **Eliminação de Dados com Consentimento:** Excluir dados tratados exclusivamente com base em consentimento prévio;
6. **Exclusão Pontual de Mídias/Anotações:** Solicitar a remoção isolada de notas de áudio ou comentários (`clearAudioNote`) sem anulação da partida;
7. **Informação sobre Compartilhamento e Oposição:** Esclarecimentos sobre terceiros e exercício do direito de oposição ao tratamento baseado em legítimo interesse (art. 18, § 2º, LGPD);
8. **Informação sobre Não Consentimento e Revogação:** Consequências de recusar consentimentos opcionais e facilidade de revogação.

7.2. **Canal e Gratuidade:**  
- Os direitos podem ser exercidos diretamente pelas configurações da conta no aplicativo ou via requerimento ao Encarregado pelo e-mail: **suporte@omni-sistemas.com**.
- O atendimento dos direitos do Art. 18 da LGPD é **inteiramente gratuito** (não se sujeitando a nenhuma taxa comercial de extração). Poderemos solicitar comprovação básica de identidade para proteger dados contra acesso indevido.

7.3. **Prazos de Atendimento:** Confirmamos a existência de tratamento em formato simplificado de forma imediata, e fornecemos declaração completa e conclusiva em **até 15 (quinze) dias** contados da solicitação, nos termos do Art. 19 da LGPD.

7.4. **Dados Vinculados a Centros de Treinamento:** Quando a solicitação envolver dados sob o controle primário de um CT, informaremos o Controlador responsável e colaboraremos ativamente para a efetivação dos direitos.

7.5. **Peticionamento à ANPD:** Você tem o direito de apresentar requerimentos perante a Autoridade Nacional de Proteção de Dados (ANPD) caso entenda que o tratamento viola a legislação.

---

## 8. Governança e Proteção Rigorosa de Menores (ECA Digital)

8.1. **Princípio do Melhor Interesse:** Todo o tratamento de dados de menores de 18 anos no RKT subordina-se à proteção integral e ao melhor interesse da criança e do adolescente (Art. 14 da LGPD e ECA Digital — Lei nº 15.211/2025).

8.2. **Monotutela Operacional e Protocolo Administrativo Cautelar:**  
- Cada atleta menor possui **1 (um) único responsável legal ativo** na plataforma para governança operacional de conta, sem afastar o poder familiar civil.
- Em caso de contestação documentada (certidão de nascimento, termo de guarda ou indício de fraude cadastral), a BE SMART LTDA aplica **bloqueio preventivo imediato de `BROADCAST` e `POOL_VISIBILITY`**, condicionando a transferência/substituição da tutela à **ordem judicial OU comprovação documental inequívoca de fraude ou guarda exclusiva**, com prazo administrativo de manifestação de 5 (cinco) dias úteis.
- O cadastro provisório de um menor por CT gera um convite seguro (`GuardianInvite`) com validade de **7 dias** para validação (expurgo/anonimização em **30 dias** se não validado).

8.3. **Autorizações Granulares do Responsável:**
- **Autorização 1 — Gestão Desportiva (`DATA` — Obrigatória):** Criação do perfil do atleta, alocação em turmas e anotação técnica de jogos.
- **Autorização 2 — Transmissão e Compartilhamento (`BROADCAST` — Opcional):** Acompanhamento externo da partida, **com pseudonimização obrigatória (`Atleta #XXXXXX` — nunca iniciais)**.
- **Autorização 3 — Estatísticas Agregadas (`STATS` — Opcional):** Cômputo dos dados em médias analíticas com corte mínimo de segurança ($N \ge 10$), sem exposição individual.
- **Autorização 4 — Pool Público de Atletas (`POOL_VISIBILITY` — Opcional):** Descoberta por código público (`athleteCode`) ou apelido (`nickname`), sem dados civis ou contatos.

8.4. **Bloqueio por Design para Treinadores Autônomos:** Treinadores particulares **não conseguem cadastrar atletas menores de 18 anos**. O menor que treina de forma particular deve ser cadastrado pelo próprio responsável legal, que então solicita o vínculo ao treinador.

8.5. **Revogação durante Partida em Andamento:** A revogação de consentimentos (`DATA` ou `BROADCAST`) surte efeito imediato para partidas futuras e novos compartilhamentos. **Para partidas já em andamento (`IN_PROGRESS`), o corte/efeito da revogação ocorre somente após o término da partida**, preservando a continuidade técnica do placar e mantendo o pseudônimo `Atleta #XXXXXX` para espectadores externos.

8.6. **Emancipação Automática aos 18 Anos:** No dia em que o jovem atinge a maioridade civil (idade ≥ 18 anos), a tutela parental é automaticamente encerrada (`EMANCIPATED`) com desvinculação dos poderes parentais e aviso administrativo na Plataforma nos 30 dias anteriores sobre a transição. O atleta passa a ser o único titular de seus consentimentos e direitos.

---

## 9. Segurança da Informação e Gestão de Incidentes

9.1. Implementamos medidas técnicas e organizacionais rigorosas para proteção dos dados:
- Identificadores técnicos opacos (`cuid()`), minimização do uso de CPF (hash HMAC-SHA256) e senhas em hash irreversível de alta entropia;
- **Sessão única ativa entre dispositivos** (`sessionVersion` — novo login encerra sessões anteriores), **Aceite Legal Camada 1** no primeiro acesso de convidados e **anti-enumeração** em conflitos de cadastro por CPF/e-mail (`cpfHash`);
- **Blindagem CWE-598:** formulários com `method="post"`, remoção de credenciais em query string/URL no middleware (`303`) e redação automática de senhas/tokens nos logs do servidor;
- Isolamento lógico *multi-tenant* restrito entre clubes e centros de treinamento;
- Rate limiting e controles contra força bruta em rotas de autenticação (limites contra rajadas por IP, bloqueio temporário por excesso de falhas com contagem regressiva e limitação de tentativas na troca de senha);
- Registro auditável de concessão e revogação de consentimentos (`AuditLog`, `ConsentEvent`);
- Controle de acesso baseado em funções estritas (RBAC).

9.2. **Fluxo de Resposta a Incidentes (Art. 48 LGPD e Resolução CD/ANPD nº 15/2024):**
1. **Detecção, Contenção e Avaliação:** Ao identificar incidente de segurança, a equipe técnica/DPO adota medidas imediatas de contenção e avalia se há risco ou dano relevante aos titulares;
2. **Comunicação Inicial:** Havendo risco ou dano relevante, a comunicação à ANPD e aos titulares afetados será efetuada em até **3 (três) dias úteis contados da ciência** do incidente (no fluxo B2B, o CT Controlador é notificado em até **48 horas** para cumprimento conjunto dos deveres legais);
3. **Informações Complementares:** Havendo necessidade de apuração forense aprofundada, as informações complementares serão enviadas em até **20 (vinte) dias úteis** após a comunicação inicial (art. 6º, § 3º, Res. 15/2024);
4. **Registro Interno:** Todos os incidentes (inclusive aqueles sem risco relevante) são documentados em registro interno mantido por no mínimo **5 (cinco) anos** (art. 10, Res. 15/2024).

---

## 10. Cookies e Armazenamento Local

10.1. **Cookies Estritamente Necessários:** Utilizamos cookies e tokens locais temporários estritamente necessários para autenticação segura, manutenção da sessão ativa e proteção CSRF.

10.2. **Armazenamento Offline (IndexedDB / LocalStorage):** Para viabilizar anotação contínua em quadras sem internet, armazenamos localmente no navegador do anotador a fila temporária de pontos para sincronização posterior.

10.3. **Ausência de Rastreamento Publicitário:** Não utilizamos cookies analíticos invasivos de terceiros nem rastreamento para propaganda comportamental.

---

## 11. Atualizações desta Política

11.1. Esta Política poderá ser atualizada periodicamente para acompanhar aprimoramentos de segurança, evolução das funcionalidades ou novas diretrizes regulatórias da ANPD.

11.2. As versões anteriores serão catalogadas e arquivadas. Alterações substanciais ou mudanças nas finalidades de tratamento serão comunicadas por aviso destacado na Plataforma (e/ou por e-mail quando habilitado), **colhendo-se novo aceite expresso** (vedado aceite tácito).

---

## 12. Legislação Aplicável e Foro

12.1. Este documento é regido pelas leis da República Federativa do Brasil, em especial pela LGPD (Lei nº 13.709/2018), pelo Marco Civil da Internet (Lei nº 12.965/2014), pelo CDC (Lei nº 8.078/1990) quando aplicável e pelo ECA Digital (Lei nº 15.211/2025).

12.2. Fica eleito o foro da **Comarca de Curitiba, Estado do Paraná**, ressalvado o direito de o consumidor optar pelo foro de seu domicílio.

---

## Histórico de Alterações

- **Versão 2.2 (31/12/2026 — pendente de revisão jurídica formal e sincronização em `src/core/legal/`):** Atualização para refletir implementações em produção até `HEAD a7d58a3b`: carência de arrependimento de 7 dias no encerramento *self-service* (`deletionRequestedAt`/`deletionScheduledFor`) e aba somente leitura *Atletas encerrados* com mascaramento LGPD; sessão única ativa (`sessionVersion`), Aceite Legal Camada 1, blindagem CWE-598 e redação de segredos em logs; anti-enumeração em conflitos de CPF (`cpfHash`); beneficiários adultos 18+ no Plano Família (`FAMILY_ADULT`, com ocultação de logs de acesso individuais ao titular); Pool `"Outros"` com `poolVisible = true` por padrão (opt-out) para novos adultos 18+ e opt-in estrito/pseudonimização para menores; e harmonização da degustação unificada (**3 partidas ou 30 dias** B2C / **30 dias** B2B) no adendo de pós-degustação.
- **Nota de esclarecimento (24/12/2026):** Detalhados qualitativamente os controles de rate limiting contra força bruta na seção `9.1` (rajadas por IP, bloqueio temporário com contagem regressiva e limitação na troca de senha).
- **Versão 2.1 (19/12/2026):** Correção de CEP para `80610-265`; inclusão de *Omni Sistemas*; remoção de terminologia paralela não prevista na LGPD e atualização da tabela 1.2 de papéis LGPD; padronização de `Atleta #XXXXXX`; esclarecimento de CPF minimizado (`cuid()` + hash); inclusão de **Asaas**, armazenamento de áudio em PostgreSQL/Neon e ausência atual de provedor automático de e-mail; inclusão de `POOL_VISIBILITY`; correção de bases legais de `STATS` e remoção de menção ao regime simplificado da Res. CD/ANPD nº 2/2022; inclusão do fluxo completo da Resolução CD/ANPD nº 15/2024; retenção harmonizada de 5 anos e descarte de áudios na anonimização; protocolo cautelar de monotutela e revogação pós-partida `IN_PROGRESS`; links para toda a família documental.
- **Versão 2.0 (17/12/2026):** Adequação ao ECA Digital, monotutela e tríade de consentimentos.


---

### Adendo — Pós-Degustação sem Assinatura (v2.2 — pendente de revisão jurídica formal)

Encerrada a degustação gratuita (**3 partidas ou 30 dias**, o que ocorrer primeiro, nos planos individuais B2C; ou **30 dias** para Clubes/CTs) sem contratação de plano ativo, aplicam-se **avisos in-app** (D+0, D+15, D+23 e D+29) conforme a seguinte régua:
- **D+0 a D+30 (Modo Consulta):** bloqueio de novas criações, anotações e acompanhamento ao vivo (**sem congelar partidas `IN_PROGRESS`**), com exportação gratuita de dados pessoais (LGPD Arts. 18 e 19, § 2º).
- **D+30 a D+60 (Carência Fria):** sem acesso operacional; reativação mediante contratação de plano e exercício gratuito dos direitos LGPD via `suporte@omni-sistemas.com`.
- **Após D+60 (+ até 30 dias técnicos):** anonimização irreversível dos dados civis e **descarte das notas de áudio**, mantendo-se histórico técnico neutro/anonimizado, registros de acesso Marco Civil (**6 meses**, art. 15) e `AuditLog`/aceites (**5 anos**; tutela de menor: **5 anos pós-maioridade**). Usuários existentes recebem aviso prévio de **15 dias**.
