# Termo de Uso da Plataforma — RKT

Versão 2.2 · Vigência a partir de 31/12/2026 · Atualizada em 31/12/2026

## Resumo em um minuto

- O RKT é uma plataforma para anotação em tempo real, acompanhamento e análise estatística de partidas de tênis, operada por **BE SMART LTDA** (nome fantasia **Omni Sistemas**, CNPJ nº 55.405.487/0001-84).
- Cada usuário atua com perfis específicos: Gestor de Clube/CT, Treinador de CT, Treinador Particular/Autônomo, Atleta, Anotador ou Responsável Legal. O acompanhamento por **Espectador** ocorre em modo leitura via link/QR code autorizado (sem perfil de conta autônoma).
- **Centros de Treinamento (CTs):** São os **Controladores** dos dados dos atletas e partidas que cadastram institucionalmente. O RKT atua como **Operador** (regido pelo Anexo I — DPA do Contrato A.1) e como **Controlador Autônomo** exclusivamente para contas de acesso, faturamento, segurança/auditoria e estatísticas agregadas e anonimizadas ($N \ge 10$).
- **Treinadores Particulares / Autônomos:** Não realizam cadastro de atletas menores de 18 anos na plataforma (**bloqueio por design**). Para treinar um menor, o próprio responsável legal realiza o cadastro e solicita o vínculo ao treinador, que apenas aceita o convite.
- **Proteção Rigorosa de Menores:** Atletas menores de 18 anos operam sob **monotutela operacional** (1 único responsável legal ativo), com protocolo administrativo cautelar em caso de contestação documentada. Para qualquer pessoa fora do grupo diretamente envolvido na partida (espectadores, links públicos e anotadores externos), o nome do menor é **obrigatoriamente pseudonimizado como `Atleta #XXXXXX`** (6 dígitos hexadecimais, estável por partida — nunca iniciais).
- **Revogação durante partida em andamento:** Tem efeito imediato para partidas futuras e novos compartilhamentos; para partidas já em andamento (`IN_PROGRESS`), o corte/efeito ocorre **somente após o término da partida**.
- Dúvidas, suporte e atendimento de direitos (DPO): **suporte@omni-sistemas.com** (*Omni Sistemas* é o nome fantasia da *BE SMART LTDA*).

---

## 1. Aceite e Documentos Vinculados

1.1. Ao criar uma conta, ao acessar ou ao utilizar a plataforma RKT, você declara ter capacidade legal para contratar e manifesta adesão integral e irrestrita a este Termo de Uso.

1.2. Fazem parte integrante e indissociável deste Termo, devendo ser lidos conjuntamente conforme o perfil de uso:
- [Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md);
- [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md);
- [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md);
- [Contrato de Prestação de Serviços — Clube/Academia (A.1)](CONTRATO_A1_CLUBE_ACADEMIA.md) (inclui Anexo I — DPA);
- [Termo de Adesão — Treinador Particular (B.1)](TERMO_B1_TREINADOR_PARTICULAR.md);
- [Termo de Adesão — Atleta Independente (B.2)](TERMO_B2_ATLETA_INDEPENDENTE.md);
- [Termo de Adesão — Responsável Legal de Menor (B.3)](TERMO_B3_RESPONSAVEL_MENOR.md);
- [Termo de Adesão — Anotador (B.4)](TERMO_B4_ANOTADOR.md).

1.3. O aceite das versões dos documentos é registrado de forma auditável e imutável pelo sistema (`AuditLog` e `TermsAcceptance`), armazenando identificador opaco do usuário, versão dos termos (`2.2`), hash SHA-256 do conteúdo aceito (`contentHash`), IP ofuscado e timestamp UTC para fins de prova jurídica. No primeiro acesso de usuários convidados ou ativados por convite, o sistema exige **Aceite Legal Camada 1** obrigatório dos Termos de Uso e da Política de Privacidade antes de liberar a operação da Plataforma.

---

## 2. Definições

| Termo | Significado |
| :--- | :--- |
| **Plataforma / RKT** | O aplicativo web, APIs, sites e sistemas tecnológicos operados por **BE SMART LTDA** (nome fantasia **Omni Sistemas**), CNPJ nº 55.405.487/0001-84, com sede na Av. República Argentina, 2773 – Portão, Curitiba/PR, CEP 80610-265. |
| **Centro de Treinamento (CT)** | Academia, clube, federação ou centro esportivo de tênis devidamente cadastrado na Plataforma. |
| **Gestor** | Usuário administrador que representa legalmente e gerencia as atividades de um CT na Plataforma. |
| **Treinador de Clube** | Treinador desportivo vinculado institucionalmente a um CT cadastrado. |
| **Treinador Particular / Autônomo** | Profissional de tênis que atua de forma autônoma fora da estrutura institucional de um CT. |
| **Atleta Independente** | Praticante maior de 18 anos com conta própria na Plataforma, sem vínculo ativo com CT (`PlayerCT`). |
| **Atleta Avulso** | Adversário ocasional sem conta no sistema (`PROVISIONAL`), cadastrado apenas com o nome para registro privado da partida (sem login, convite ou exposição pública em `PUBLIC`). |
| **Beneficiário Adulto (Plano Família)** | Familiar maior de 18 anos vinculado a um Plano Família (`FAMILY_ADULT`), não sujeito à tutela ECA de menor e com proteção de privacidade individual. |
| **Anotador** | Usuário com plano próprio credenciado para registrar pontos, games, sets, comentários e notas de áudio durante uma partida. |
| **Responsável Legal** | Pai, mãe ou tutor legal civilmente responsável por atleta menor de 18 anos. |
| **Espectador** | Modo de acompanhamento em leitura via link ou QR code autorizado de uma partida (não constitui perfil ou área de conta autônoma). |
| **Pool de Atletas** | Funcionalidade opcional e voluntária (`poolVisible`) que permite a busca e descoberta de perfis de atletas entre clubes por código público (`athleteCode`) ou apelido (`nickname`). |

---

## 3. Elegibilidade e Condições de Uso

3.1. **Capacidade Civil:** A utilização das funcionalidades operacionais da Plataforma é destinada a pessoas naturais plenamente capazes ou a pessoas jurídicas regularmente constituídas.

3.2. **Participação de Menores:** Atletas menores de 18 anos participam estritamente como titulares de ficha desportiva, dependendo de autorização prévia, expressa e soberana de seu responsável legal para ativação de conta ou acompanhamento, nos moldes do **ECA Digital (Lei nº 15.211/2025)** e do Art. 14 da LGPD.

3.3. **Cadastro Institucional do CT:** O Gestor declara possuir poderes de representação estatutária ou contratual para vincular o CT a este Termo, respondendo por dados verdadeiros prestados sobre a entidade e seu corpo técnico.

3.4. **Atuação do Treinador Autônomo:** O treinador autônomo atua como pessoa física em nome próprio e responde pessoalmente pela veracidade de suas atividades desportivas, **sendo expressamente vedado o cadastro direto de atletas menores de 18 anos por este perfil (bloqueio por design)**. Para acompanhar um atleta menor, o treinador deve orientar o responsável legal a realizar o cadastro e solicitar o vínculo pelo painel parental, cabendo ao treinador apenas aceitar o convite.

---

## 4. Conta, Credenciais e Segurança

4.1. **Identificação e Login:** O acesso à conta é pessoal e intransferível. Internamente, todos os registros utilizam identificadores técnicos opacos (`cuid()`). O CPF **não é chave primária**; é tratado de forma minimizada como credencial alternativa de login, prevenção à duplicidade cadastral e validação de tutela, protegido com hash criptográfico (HMAC-SHA256) e ofuscação nos registros aplicáveis.

4.2. **Credenciais Temporárias e Senhas:** Senhas são armazenadas exclusivamente através de funções de hash criptográfico irreversível e de alta entropia. Senhas provisórias geradas pelo sistema para ativação de contas são aleatórias, seguras (mínimo de 12 caracteres) e entregues de forma privada ao titular por link de ativação, devendo ser alteradas no primeiro acesso.

4.3. **Dever de Guarda, Sessão Única e Notificação:** O usuário é o único responsável pela guarda de sua senha. A Plataforma aplica política de **sessão única ativa entre dispositivos** (`sessionVersion`): um novo login invalida automaticamente sessões abertas anteriormente em outros dispositivos. Qualquer suspeita de comprometimento de credenciais deve ser comunicada imediatamente ao RKT para revogação preventiva da sessão.

4.4. **Proteção de Credenciais e Anti-Enumeração:** Todos os formulários de autenticação e cadastro utilizam envio seguro (`POST`), com proteção contra exposição de credenciais em URL/GET (CWE-598) e mensagens padronizadas anti-enumeração em conflitos de cadastro (CPF/e-mail), sem confirmar previamente a existência de contas de terceiros.

---

## 5. Perfis de Acesso e Isolamento de Dados

5.1. A Plataforma opera sob controle rigoroso de acesso baseado em funções (RBAC) e arquitetura *multi-tenant*, garantindo que os dados de um CT permaneçam estritamente isolados de outras agremiações e de treinadores autônomos:

| Perfil | Escopo de Acesso | Limitações Estritas |
| :--- | :--- | :--- |
| **Gestor de CT** | Administra atletas e treinadores vinculados ao seu CT; visualiza e anota todas as partidas de sua agremiação (vê nome civil completo de atletas do CT). | Restrito estritamente à entidade esportiva que gerencia. |
| **Treinador de CT** | Visualiza e anota partidas de atletas de sua turma ou onde possua vínculo desportivo ativo (vê nome civil completo de atletas vinculados). | Sem acesso a turmas ou dados desportivos de outros CTs. |
| **Treinador Autônomo** | Cadastra e anota partidas exclusivamente para atletas adultos; pode aceitar vínculo com menor previamente cadastrado pelo responsável legal. | **Bloqueio por design:** Não cadastra atletas menores de 18 anos. |
| **Atleta** | Acompanha seu próprio histórico desportivo, relatórios de evolução e telemetria de pontos. | Não edita notas técnicas de terceiros; atleta menor opera com proteção parental. |
| **Anotador** | Registra pontos, comentários lícitos e notas técnicas de áudio em partidas autorizadas (plano pago próprio conforme [B.4](TERMO_B4_ANOTADOR.md)). | Quando integra o grupo diretamente envolvido na partida, vê nome civil completo; fora dele, vê exclusivamente `Atleta #XXXXXX`. |
| **Responsável Legal** | Fiscaliza partidas do dependente menor, gerencia consentimentos e solicita vínculo com CT ou treinador. | Monotutela operacional: 1 único responsável ativo por menor (sujeito a protocolo cautelar). |
| **Espectador** *(modo leitura via link)* | Acompanha telemetria e pontuação de partidas mediante link ou QR code autorizado (não é perfil/área de conta autônoma). | Modo estrito de leitura; nomes de menores exibidos compulsoriamente como `Atleta #XXXXXX` (nunca iniciais). |

---

## 6. Papéis de Tratamento e Governança perante a LGPD

6.1. **Papel de Controlador do CT (B2B):** O Centro de Treinamento é o **Controlador** dos dados de atletas vinculados institucionalmente e partidas que cadastra, cabendo-lhe definir as finalidades e garantir base legal legítima perante os atletas e seus responsáveis.

6.2. **Papel do RKT perante o CT:** A **BE SMART LTDA (RKT)** atua na qualidade de **Operador** técnico para os dados gerenciados pelo CT, tratando-os sob as instruções contratuais estabelecidas no [Contrato A.1](CONTRATO_A1_CLUBE_ACADEMIA.md) e em seu **Anexo I — Adendo de Tratamento de Dados (DPA)**. Atua como **Controlador Autônomo** exclusivamente para gestão das contas de acesso da plataforma, faturamento, segurança/auditoria (`AuditLog`) e geração de estatísticas agregadas e anonimizadas ($N \ge 10$).

6.3. **Treinador Particular e Usuários Autônomos:** O Treinador Particular ([B.1](TERMO_B1_TREINADOR_PARTICULAR.md)) atua como **Controlador** de sua carteira de atletas adultos cadastrados, sendo a BE SMART LTDA Operadora para tais registros e Controladora para conta, faturamento e segurança. Nos fluxos de Atleta Independente ([B.2](TERMO_B2_ATLETA_INDEPENDENTE.md)), Responsável Legal Autônomo ([B.3](TERMO_B3_RESPONSAVEL_MENOR.md)) e Anotador ([B.4](TERMO_B4_ANOTADOR.md)), a BE SMART LTDA atua como **Controladora**.

6.4. **Obrigações do Centro de Treinamento:** O CT se compromete a:
- Cadastrar apenas atletas que possuam vínculo efetivo desportivo com a agremiação;
- Informar formalmente os atletas e responsáveis sobre a utilização do RKT e disponibilizar as Políticas de Privacidade aplicáveis;
- Atestar a conferência de documentos oficiais no cadastramento presencial de menores de idade, informando o contato de WhatsApp/telefone verídico do responsável;
- Abster-se terminantemente de inserir dados de saúde (diagnósticos médicos de lesões) em campos abertos de anotação;
- Atender com presteza e repassar ao RKT eventuais requisições de titulares de dados (Art. 18 da LGPD);
- Revogar imediatamente o acesso de treinadores ou funcionários desvinculados do CT.

6.5. **Saída do Atleta e Integridade Desportiva:** Ao término do vínculo entre atleta e CT, os registros e pontos das partidas disputadas permanecem arquivados na base do clube e na plataforma, garantindo a integridade dos históricos esportivos dos adversários. Em caso de solicitação de eliminação por atleta ou responsável, aplica-se **anonimização irreversível dos dados civis** em até 30 dias, preservando apenas a pontuação técnica neutra da partida (sem voz nem dados civis).

6.6. **Responsabilidade e Direito de Regresso:** Nas relações empresariais (B2B), o CT e os treinadores respondem por danos materiais, morais ou sanções administrativas decorrentes de inserção de dados ilegítimos, falsos ou não autorizados, assegurado ao RKT direito de regresso. Nas relações sujeitas ao Código de Defesa do Consumidor (CDC), nenhuma cláusula deste Termo afasta a responsabilidade objetiva da BE SMART LTDA por falhas de segurança ou vícios imputáveis ao próprio sistema, observando-se proporcionalidade conforme dolo ou culpa e as normas legais cogentes.

---

## 7. Proteção Especial de Menores de 18 Anos (ECA Digital)

7.1. O cadastro e a operação desportiva de atletas menores de 18 anos são subordinados ao **ECA Digital (Lei nº 15.211/2025)** e ao Art. 14 da LGPD.

7.2. **Autorizações Granulares do Responsável Legal:**
1. **`DATA` (Obrigatória):** Gestão desportiva, registro de pontos e acompanhamento técnico;
2. **`BROADCAST` (Opcional):** Transmissão e compartilhamento ao vivo com público externo, **sob salvaguarda obrigatória de pseudonimização (`Atleta #XXXXXX` — 6 dígitos hexadecimais, estável por partida, nunca iniciais)**;
3. **`STATS` (Opcional):** Inclusão em métricas e modelos comparativos da plataforma, sob salvaguarda de amostra mínima de segurança ($N \ge 10$);
4. **`POOL_VISIBILITY` (Opcional):** Ativação voluntária da visibilidade no Pool Público de Atletas por `athleteCode` ou `nickname`, sem exposição de dados civis ou contatos.

7.3. **Prazos do Convite e Travas:** Se o responsável legal não validar o convite de tutela (`GuardianInvite`) em até **7 dias**, o menor permanece impedido de ser escalado para novas partidas. Sem validação em até **30 dias**, os dados pré-cadastrais são permanentemente anonimizados ou expurgados.

7.4. **Monotutela Operacional e Protocolo Administrativo Cautelar:** A regra de 1 (um) único responsável legal ativo é uma limitação operacional de governança de conta e não afasta o poder familiar civil. Em caso de contestação documentada (certidão de nascimento, termo de guarda ou indício de fraude cadastral), a BE SMART LTDA aplica **bloqueio preventivo imediato de `BROADCAST` e `POOL_VISIBILITY`**, condicionando a transferência ou substituição da tutela à **ordem judicial OU comprovação documental inequívoca de fraude ou guarda exclusiva**, observado prazo administrativo de manifestação de 5 (cinco) dias úteis.

7.5. **Revogação durante Partida em Andamento:** A revogação de consentimentos (`DATA` ou `BROADCAST`) tem efeito imediato para novas partidas e novos links de compartilhamento. **Para partidas já em andamento (`IN_PROGRESS`), o corte/efeito da revogação ocorre somente após o término da partida**, preservando a continuidade técnica do placar e mantendo o pseudônimo `Atleta #XXXXXX` para espectadores externos.

---

## 8. Regras de Conteúdo, Anotação e Notas de Áudio

8.1. **Fidelidade Técnica:** Os anotadores devem registrar a pontuação com estrita boa-fé e veracidade. Todas as edições e correções de placar ficam catalogadas em trilha de auditoria (`MatchScoreEdit`).

8.2. **Notas de Áudio e Comentários:** O recurso de gravação de voz destina-se exclusivamente a apontamentos táticos e desportivos de curta duração.
- É expressamente vedado gravar conversas de terceiros, proferir ofensas, calúnias, discriminações ou capturar áudios de conteúdo sensível.
- Notas de áudio são armazenadas de forma restrita no banco de dados (PostgreSQL/Neon), sem processamento biométrico, e **nunca são disponibilizadas para links públicos ou espectadores**.
- É garantido ao atleta e ao responsável legal o direito de pleitear a **exclusão isolada de notas de áudio ou comentários (`clearAudioNote`)**, preservando-se os pontos disputados. Na anonimização/encerramento da conta, as notas de áudio vinculadas são descartadas sem retenção perpétua de voz.

8.3. **Licença de Uso de Dados Técnicos:** O usuário outorga à Plataforma licença gratuita e não exclusiva para processar os dados técnicos das partidas enquanto necessários às finalidades de operação, cálculo de rankings e geração de estatísticas agregadas e anonimizadas. **Esta licença não restringe nem afasta direitos indisponíveis do titular previstos na LGPD** (incluindo revogação de consentimento quando aplicável, oposição, anonimização ou eliminação de dados pessoais).

---

## 9. Pool Público de Atletas (Opt-in)

9.1. A participação no Pool Global de Atletas é estritamente voluntária e opera por **opt-in explícito (`poolVisible` / `POOL_VISIBILITY`)**, mantendo-se oculta por padrão (*privacy by default*).

9.2. Uma vez ativado pelo atleta maior ou pelo responsável legal de menor (conforme [TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md)), o perfil esportivo passa a ser localizável por outros CTs e treinadores através do código público (`athleteCode`) ou apelido (`nickname`), sem exposição pública de documentos civis (CPF), dados de contato ou endereço.

---

## 10. Condutas Proibidas

10.1. É terminantemente proibido:
- Praticar engenharia reversa, descompilação, *scraping* ou extração automatizada de dados em massa da Plataforma;
- Tentar violar barreiras de segurança, burlar gates de tutela ou injetar códigos maliciosos;
- Cadastrar dados civis falsificados ou forjar parentesco legal em relação a atletas menores;
- Utilizar informações de atletas ou partidas para fins comerciais, publicitários ou de apostas não autorizadas;
- Praticar assédio, ofensas ou intimidações contra qualquer usuário ou atleta.

10.2. A infração sujeita o infrator ao encerramento sumário de sua conta, cancelamento de acessos do CT e responsabilização civil e criminal.

---

## 11. Condições de Disponibilidade e Planos Comerciais

11.1. O RKT emprega melhores práticas para assegurar alta disponibilidade da infraestrutura. A Plataforma disponibiliza tecnologia de contingência offline no navegador para garantir que anotações em quadras sem sinal sejam sincronizadas com segurança quando restabelecida a conexão.

11.2. **Planos e Condições Comerciais:** Os termos comerciais, cobranças, multas, SLA e encerramento de planos pagos regem-se pelos instrumentos específicos aplicáveis a cada perfil ([Contrato A.1](CONTRATO_A1_CLUBE_ACADEMIA.md) para CTs/Clubes; [B.1](TERMO_B1_TREINADOR_PARTICULAR.md) para Treinador Particular; [B.2](TERMO_B2_ATLETA_INDEPENDENTE.md) para Atleta Independente; [B.4](TERMO_B4_ANOTADOR.md) para Anotador). Quaisquer novos módulos pagos serão informados previamente com clareza, vedadas cobranças surpresa ou retroativas (Art. 51 do CDC).

---

## 12. Propriedade Intelectual

12.1. O software RKT, código-fonte, arquitetura, marcas, logotipos, telas, design system e algoritmos são de titularidade exclusiva da **BE SMART LTDA**, protegidos pela Lei de Software (Lei nº 9.609/1998) e pela Lei de Direitos Autorais (Lei nº 9.610/1998). É concedida ao usuário licença temporária, revogável e não transferível para fruição do serviço nos estritos termos deste instrumento.

---

## 13. Suspensão, Encerramento e Rescisão

13.1. O usuário pode requerer o encerramento *self-service* de sua conta pelas configurações do sistema ou pelo canal de suporte, aplicando-se **carência de arrependimento de 7 (sete) dias** (`deletionScheduledFor`) antes da efetivação. Vínculos institucionais com Academias podem ser encerrados por solicitação bilateral (`ClubUnlinkRequest`). Caso o usuário exerça tutela sobre atletas menores, é obrigatório realizar o **handoff prévio da tutela** (ou encerramento do vínculo do menor) antes da conclusão do encerramento da conta.

13.2. O RKT reserva-se o direito de suspender ou rescindir preventivamente o acesso de qualquer usuário ou CT em caso de suspeita fundada de fraude, violação das normas do ECA Digital, quebra de segurança ou inadimplemento contratual grave. Em caso de inadimplência financeira nos planos pagos, o modo consulta (D+5) impede novas partidas e novos cadastros **sem congelar partidas já em andamento (`IN_PROGRESS`)**.

13.3. **Degustação Unificada, Isenções em 2 Camadas e Pós-Degustação:** a degustação gratuita é de **30 dias corridos** para Academias/CTs (B2B) e de **3 partidas ou 30 dias** (o que ocorrer primeiro) para contas pessoais (B2C: Atleta Independente, Treinador Particular e Anotador). Durante o período de degustação (`FREE_TRIAL`/`LAST_FREE`), **não é permitida a exclusão de partidas** (`TRIAL_DELETE_FORBIDDEN`). A Plataforma pode conceder **isenções administrativas em 2 camadas ortogonais** (`BillingExemption`: liberação temporária de acesso `ACCESS_GRANT` e/ou desconto financeiro `FEE_DISCOUNT`), geridas pelo Suporte. Encerrada a degustação sem contratação de plano ativo, aplica-se a seguinte régua com **avisos in-app**:
- **D+0 a D+30 (Modo Consulta):** bloqueio de novas criações, anotações e acompanhamento ao vivo (**sem congelar partidas `IN_PROGRESS`**), com exportação gratuita dos dados pessoais (LGPD Arts. 18 e 19, § 2º) e avisos nos marcos **D+0, D+15, D+23 e D+29**;
- **D+30 a D+60 (Carência Fria):** sem acesso operacional ao aplicativo; reativação mediante assinatura e exercício gratuito dos direitos LGPD via `suporte@omni-sistemas.com`;
- **Após D+60 (execução técnica em até 30 dias):** anonimização irreversível dos dados civis e **descarte das notas de áudio**, preservando-se apenas histórico técnico neutro/anonimizado, registros de acesso do Marco Civil (**6 meses**, art. 15) e `AuditLog`/aceites (**5 anos**; tutela de menor: **5 anos pós-maioridade**). Usuários existentes serão avisados com **15 dias de antecedência**.

---

## 14. Atualizações deste Termo

14.1. Este Termo poderá sofrer revisões periódicas para aprimoramento de recursos, adequação técnica ou cumprimento de novas normas regulatórias.

14.2. **Re-aceite Expresso em Alterações Substanciais:** Alterações substanciais que afetem bases legais, consentimentos, direitos de titulares ou condições comerciais serão comunicadas por aviso em destaque na Plataforma (e/ou por e-mail quando habilitado), **exigindo novo aceite expresso** para a versão atualizada antes da continuidade do uso — vedado aceite tácito. Caso não concorde, o usuário poderá encerrar sua conta ou rescindir o plano sem multa.

---

## 15. Legislação Aplicável e Foro de Eleição

15.1. Este Termo de Uso é interpretado e regido pelas leis da República Federativa do Brasil, em especial pela Lei nº 12.965/2014 (Marco Civil da Internet), pelo Decreto nº 8.771/2016, pela Lei nº 13.709/2018 (LGPD), pelo Código de Defesa do Consumidor (Lei nº 8.078/1990) quando aplicável e pela Lei nº 15.211/2025 (ECA Digital).

15.2. Fica eleito o foro da **Comarca de Curitiba, Estado do Paraná**, como o competente para dirimir quaisquer litígios decorrentes deste Termo, sem prejuízo da aplicação do foro protetivo do domicílio do consumidor quando cabível (art. 101, I, CDC).

15.3. **Canais de Atendimento e Encarregado:**  
- **Suporte Geral e Encarregado pelo Tratamento de Dados Pessoais (DPO):** **suporte@omni-sistemas.com** (*Omni Sistemas* é o nome fantasia da **BE SMART LTDA**; canal unificado enquanto o canal dedicado do DPO não é implantado).

---

## Histórico de Alterações

- **Versão 2.2 (31/12/2026 — pendente de revisão jurídica formal e sincronização em `src/core/legal/`):** Atualização para refletir implementações em produção até `HEAD a7d58a3b`: sessão única ativa entre dispositivos (`sessionVersion`), Aceite Legal Camada 1 obrigatório no primeiro acesso de convidados, degustação unificada (**30 dias** para Academias e **3 partidas ou 30 dias** para contas pessoais) com bloqueio de exclusão em degustação (`TRIAL_DELETE_FORBIDDEN`), política de isenções em 2 camadas (`ACCESS_GRANT` / `FEE_DISCOUNT`), encerramento *self-service* com carência de 7 dias e handoff obrigatório de menores, desvínculo bilateral (`ClubUnlinkRequest`), distinção canônica **Atleta Independente × Atleta Avulso**, beneficiários 18+ no Plano Família (`FAMILY_ADULT`), blindagem CWE-598 e recusa padronizada anti-enumeração em conflitos de cadastro (CPF/e-mail).
- **Nota de esclarecimento (24/12/2026):** Esclarecido que **Espectador** corresponde ao modo de acompanhamento em leitura via link/QR code autorizado (não constitui perfil ou área de conta autônoma).
- **Versão 2.1 (19/12/2026):** Adequação integral ao parecer jurídico e à auditoria EGM: inclusão do endereço completo (CEP 80610-265) e nome fantasia *Omni Sistemas*; alinhamento de links relativos `.md` para toda a família A.1/B.1–B.4; matriz única de papéis LGPD; esclarecimento de que o CPF não é chave primária (`cuid()`); fluxo de vínculo de menor com Treinador Particular; regra de visibilidade do Anotador (grupo vs. fora do grupo); protocolo administrativo cautelar de monotutela; revogação de consentimento com efeito pós-partida para jogos `IN_PROGRESS`; ressalvas LGPD/CDC na licença (8.3) e regresso (6.6); inclusão de `POOL_VISIBILITY`; descarte de áudios na anonimização e vedação a aceite tácito em alterações substanciais.
- **Versão 2.0 (17/12/2026):** Incorporação do ECA Digital (Lei nº 15.211/2025), monotutela, tríade de consentimentos e pseudonimização `Atleta #XXXXXX`.
