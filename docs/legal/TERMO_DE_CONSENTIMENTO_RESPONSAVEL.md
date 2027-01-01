# Termo de Consentimento do Responsável Legal — RKT

Versão 2.2 · Vigência a partir de 31/12/2026 · Atualizada em 31/12/2026

Este Termo formaliza o consentimento específico, destacado e informado emitido pelo pai, pela mãe ou pelo tutor legal para o tratamento de dados pessoais de atleta menor de 18 anos na plataforma RKT, operada por **BE SMART LTDA** (nome fantasia **Omni Sistemas**, CNPJ nº **55.405.487/0001-84**, Av. República Argentina, 2773 – Portão, Curitiba/PR, CEP **80610-265**), em estrito cumprimento ao **Art. 14, § 1º, da Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD)**, ao **ECA Digital (Lei nº 15.211/2025)** e às diretrizes do **Enunciado CD/ANPD nº 1/2023**.

Os campos entre chaves duplas `{{...}}` são preenchidos dinamicamente pela Plataforma no ato da emissão ou visualização do comprovante eletrônico de aceite.

---

## 1. Identificação das Partes e Tutela Civil

| Campo | Dado Cadastrado |
| :--- | :--- |
| **Atleta Menor — Nome Completo** | {{menor_nome}} |
| **Atleta Menor — CPF** | {{menor_cpf}} |
| **Atleta Menor — Data de Nascimento** | {{menor_nascimento}} |
| **Responsável Legal — Nome Completo** | {{responsavel_nome}} |
| **Responsável Legal — CPF** | {{responsavel_cpf}} |
| **Responsável Legal — Data de Nascimento** | {{responsavel_nascimento}} |
| **Responsável Legal — Grau de Parentesco** | {{responsavel_parentesco}} |
| **Responsável Legal — Telefone / WhatsApp** | {{responsavel_telefone}} |
| **Responsável Legal — E-mail** | {{responsavel_email}} |
| **Centro de Treinamento Vinculado (CT / quando aplicável)** | {{ct_nome}} |
| **Data e Hora UTC do Aceite** | {{data_hora_aceite}} |
| **Hash SHA-256 do Comprovante** | {{content_hash}} |
| **Versão Homologada deste Termo** | 2.2 |

1.1. **Papéis de Tratamento (LGPD):**
- **Quando o menor está vinculado a um Centro de Treinamento (CT):** o **CT** é o **Controlador** dos dados desportivos e do cadastro institucional do atleta; a **BE SMART LTDA** (RKT) atua exclusivamente como **Operadora** técnica (sob o Anexo I — DPA do [Contrato A.1](CONTRATO_A1_CLUBE_ACADEMIA.md)) e como **Controladora Autônoma** apenas para gestão das contas de acesso, segurança/auditoria (`AuditLog`) e estatísticas agregadas/anonimizadas ($N \ge 10$).
- **Quando o menor é cadastrado de forma autônoma pelo Responsável Legal (sem CT):** a **BE SMART LTDA** atua como **Controladora** dos dados, nos termos do [Termo de Adesão — Responsável Legal de Menor (B.3)](TERMO_B3_RESPONSAVEL_MENOR.md).

1.2. **Monotutela Operacional e Protocolo Administrativo Cautelar:** O sistema admite **1 (um) único responsável legal ativo** por atleta menor como limitação operacional de governança de conta (sem afastar o poder familiar civil). Em caso de **contestação documentada** (certidão de nascimento, termo de guarda ou indício de fraude cadastral), a BE SMART LTDA aplica **bloqueio preventivo imediato de `BROADCAST` e `POOL_VISIBILITY`**, condicionando a transferência ou substituição da tutela à **ordem judicial OU comprovação documental inequívoca de fraude ou guarda exclusiva**, observado prazo administrativo de manifestação de 5 (cinco) dias úteis.

1.3. **Bloqueio de Treinador Particular:** Treinadores particulares **não conseguem cadastrar atletas menores de 18 anos**. O vínculo com um treinador particular somente ocorre mediante cadastro prévio pelo próprio Responsável Legal e posterior solicitação/aceite do convite.

1.4. **Escopo (Menores vs. Beneficiários 18+), Link de Primeiro Acesso e Handoff:** Este Termo aplica-se exclusivamente a dependentes **menores de 18 anos**; familiares maiores de 18 anos incluídos no Plano Família (`FAMILY_ADULT`) não estão sujeitos à tutela parental. Quando habilitado pelo Responsável, o acesso próprio do dependente ocorre via **Link de Primeiro Acesso** com proteção anti-takeover (`409` se já houver conta ativa). Em caso de pedido de encerramento *self-service* da conta do Responsável (carência de arrependimento de 7 dias), é obrigatório o **handoff prévio da tutela** dos menores vinculados antes da efetivação.

---

## 2. Autorizações Granulares do Responsável Legal

O consentimento parental no RKT é estruturado de forma granular em **4 (quatro) autorizações distintas e auditáveis**, cada uma sujeita a manifestação expressa e independente (vedados consentimentos pré-marcados):

### Autorização 1 — Gestão Desportiva e Operação (`DATA`) [Obrigatória]
- **Finalidade:** Permite a criação do perfil esportivo do atleta menor, inclusão nas listas de treino, anotação técnica de pontos de partidas e cálculo de rankings desportivos internos.
- **Caráter Obrigatório:** Sem esta autorização, o menor não pode ser cadastrado ou participar de partidas operadas pelo sistema.
- **Revogação:** A finalidade `DATA` é indispensável para a operação do menor na Plataforma e **não pode ser revogada de forma isolada enquanto a conta/vínculo estiver ativo** (sua cessação ocorre mediante encerramento/desativação da conta ou vínculo, respeitado o handoff quando aplicável). Para partidas já em andamento (`IN_PROGRESS`), qualquer corte/efeito ocorre somente após o término da partida, preservando a continuidade técnica do placar e mantendo o pseudônimo `Atleta #XXXXXX` para espectadores externos.

### Autorização 2 — Transmissão e Compartilhamento de Partidas (`BROADCAST`) [Opcional]
- **Finalidade:** Autoriza o acompanhamento em tempo real dos lances e placares das partidas do menor por terceiros (familiares, amigos e torcida) via link público ou QR code.
- **Salvaguarda de Pseudonimização Obrigatória (`Atleta #XXXXXX`):** Em qualquer feed ao vivo, convite ou link público (bem como para anotadores fora do grupo diretamente envolvido na partida), **o nome civil do atleta menor é compulsoriamente substituído por pseudônimo aleatório estável por partida de 6 dígitos hexadecimais (`Atleta #XXXXXX` — nunca iniciais)**. Nenhum visualizador externo tem acesso ao nome verdadeiro, documentos, e-mail, telefone ou notas de áudio da criança.
- **Revogação:** Tem efeito imediato para novos links e futuras partidas; **para partidas já em andamento (`IN_PROGRESS`), o corte ocorre somente após o término da partida**.
- **Caráter Opcional:** A recusa não impede o atleta de treinar ou jogar normalmente.

### Autorização 3 — Pool Estatístico da Plataforma (`STATS`) [Opcional]
- **Finalidade:** Autoriza a inclusão das ações de jogo do atleta em modelos analíticos e comparativos técnicos de desempenho desportivo agregados por categoria e tipo de piso.
- **Salvaguarda de Amostra Mínima ($N \ge 10$):** Nenhum dado é computado ou exibido em grupos inferiores a 10 jogos ou atletas, impedindo qualquer risco de reidentificação individual.
- **Vedações:** Não há perfilamento de consumo, publicidade direcionada nem decisões automatizadas de efeito excludente.

### Autorização 4 — Visibilidade no Pool Público de Atletas (`POOL_VISIBILITY`) [Opcional]
- **Finalidade:** Autoriza que o perfil esportivo do menor possa ser localizado por outros CTs e treinadores por meio do código público (`athleteCode`) ou apelido (`nickname`).
- **Salvaguardas:** Oculto por padrão (*privacy by default*). **Nunca expõe** nome civil completo, CPF, data de nascimento completa, endereço, telefone ou e-mail do menor ou do responsável.
- **Caráter Opcional:** A recusa não impede o uso da Plataforma no CT ou com treinador já vinculado.

---

## 3. Dados Coletados e Tratados

3.1. **Ficha do Menor:** Identificador interno opaco (`cuid()`), nome civil completo, CPF (minimizado com hash HMAC-SHA256 / ofuscação quando aplicável), data de nascimento, gênero/sexo, clube/CT vinculado, cidade, UF, mão dominante (destro ou canhoto), tipo de backhand, rankings, código público (`athleteCode`) e apelido opcional (`nickname`).

3.2. **Ações Desportivas da Partida:** Placar, games, sets, tiebreaks, ações técnicas do ponto (sacador, tipo de golpe, erros, winners, pique na quadra), histórico de correções de placar, comentários textuais e notas de áudio gravadas pelo anotador em quadra.

3.3. **Dados do Responsável:** Nome civil, CPF, data de nascimento, telefone/WhatsApp com DDD, e-mail e grau de parentesco.

3.4. **Não Coleta de Dados Sensíveis:** O RKT **não coleta biometria facial ou vocal, imagens em vídeo de quadra, geolocalização contínua nem dados médicos de saúde**.

3.5. **Proteção sobre Notas de Áudio:** O recurso de áudio destina-se apenas a notas técnicas curtas do anotador sobre os lances do jogo, armazenadas de forma restrita no banco de dados (PostgreSQL/Neon). Os áudios **nunca são transmitidos a espectadores**, não sofrem análise biométrica e o responsável possui o direito expresso de requerer a **exclusão isolada de notas de áudio ou comentários (`clearAudioNote`)** a qualquer tempo.

---

## 4. Retenção de Dados e Guarda Probatória

4.1. **Dados Civis e Notas de Áudio:** Em caso de encerramento da conta ou pedido de eliminação, os dados civis do menor são **anonimizados irreversivelmente em até 30 dias**, e as notas de áudio vinculadas são descartadas (sem retenção perpétua de voz).

4.2. **Histórico Técnico Esportivo:** Preservado de forma **anonimizada e neutra** para integridade dos resultados de terceiros e adversários.

4.3. **Registros Técnicos de Consentimento:** Os registros eletrônicos comprobatórios de outorga de consentimento (`ConsentRecord`, `ConsentEvent`, `TermsAcceptance` e `AuditLog`) são arquivados por **5 (cinco) anos contados da maioridade (18 anos) ou do encerramento do vínculo** (arts. 27 CDC e 206, § 5º, I CC), **sem implicar exclusão de conta emancipada ativa**.

---

## 5. Emancipação Automática aos 18 Anos

5.1. No dia em que o atleta completa 18 anos (**idade ≥ 18 anos**), a tutela parental na Plataforma é automaticamente extinta (`status = EMANCIPATED`) e os poderes do responsável cessam **de imediato**.

5.2. Nos 30 dias anteriores ao aniversário, a Plataforma exibe aviso administrativo sobre a transição. No acesso subsequente do atleta, ele assume diretamente a titularidade civil de sua conta, dados e autorizações.

---

## 6. Declaração Formal de Aceite do Responsável Legal

Ao assinar eletronicamente este Termo no fluxo de validação da Plataforma (com **todas as opções desmarcadas por padrão** para manifestação livre e inequívoca — art. 8º LGPD), o Responsável Legal atesta sob as penas da lei:

- [ ] **Declaração de Tutela:** Declaro sob as penas da lei que sou pai, mãe ou tutor legal civil do atleta menor identificado na Seção 1, que possuo plena capacidade civil e que as informações prestadas são verdadeiras.
- [ ] **Conhecimento das Políticas:** Li, compreendi e concordo integralmente com o [Termo de Uso da Plataforma](TERMOS_DE_USO.md), a [Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md), a [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md) e, quando aplicável, o [Termo de Adesão — Responsável Legal de Menor (B.3)](TERMO_B3_RESPONSAVEL_MENOR.md).
- [ ] **Consentimento `DATA` (Obrigatório):** Outorgo consentimento específico para o tratamento dos dados civis e desportivos do atleta menor para fins de gestão e operação de treinos e jogos.
- [ ] **Autorização `BROADCAST` (Opcional):** [ ] Autorizo / [ ] Não autorizo a transmissão ao vivo das partidas do menor com substituição obrigatória do nome civil por pseudônimo aleatório (`Atleta #XXXXXX`).
- [ ] **Autorização `STATS` (Opcional):** [ ] Autorizo / [ ] Não autorizo o cômputo dos dados desportivos no pool analítico agregado da Plataforma com salvaguarda de amostra mínima ($N \ge 10$).
- [ ] **Autorização `POOL_VISIBILITY` (Opcional):** [ ] Autorizo / [ ] Não autorizo a visibilidade do perfil esportivo do menor no Pool Público de Atletas por `athleteCode` ou `nickname` (sem dados civis nem contatos).

---

## 7. Canais de Atendimento e Foro

7.1. Para revogação de consentimentos, retificação cadastral, exclusão pontual de áudios ou exercício de direitos do Art. 18 da LGPD, o responsável poderá utilizar o painel autenticado (`/responsavel`) ou contatar gratuitamente o Suporte e Encarregado pelo Tratamento de Dados Pessoais (DPO):
- **E-mail de Atendimento (Suporte e DPO):** **suporte@omni-sistemas.com** (*Omni Sistemas* é o nome fantasia da *BE SMART LTDA*).

7.2. Fica eleito o foro da **Comarca de Curitiba, Estado do Paraná**, como o competente para dirimir quaisquer litígios decorrentes deste Termo de Consentimento, ressalvado o domicílio do consumidor.

---

## Histórico de Alterações

- **Versão 2.2 (31/12/2026 — pendente de revisão jurídica formal e sincronização em `src/core/legal/`):** Atualização para refletir implementações em produção até `HEAD a7d58a3b`: distinção expressa entre dependentes menores e beneficiários adultos 18+ no Plano Família (`FAMILY_ADULT`); habilitação via Link de Primeiro Acesso com proteção anti-takeover; handoff obrigatório de menores no pedido de encerramento *self-service* do Responsável (carência de 7 dias); e alinhamento da não-revogação isolada do consentimento obrigatório `DATA` (vinculada ao encerramento/desativação).
- **Versão 2.1 (19/12/2026):** Substituição do regime anterior pela separação estrita CT Controlador / RKT Operador (ou RKT Controlador no fluxo autônomo); substituição da variável legada do clube por `{{ct_nome}}`; inclusão de endereço completo (CEP `80610-265`) e *Omni Sistemas*; inclusão de `POOL_VISIBILITY`; remoção de caixas pré-marcadas na Seção 6; protocolo administrativo cautelar de monotutela; revogação com efeito pós-partida `IN_PROGRESS`; descarte de áudios na anonimização; correção de `idade >= 18`; referência a `TERMO_B3_RESPONSAVEL_MENOR.md`.
- **Versão 2.0 (17/12/2026):** Publicação sob ECA Digital (Lei nº 15.211/2025).
