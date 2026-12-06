# Prompt de instalação do inema-motores

Leia o README e os arquivos da pasta deploy/docker do repositório https://github.com/inematds/inemaccbot. Antes de alterar qualquer coisa, confira o que existe no GitHub, o que já está na VPS e quais robôs e automações eu uso. Se eu ainda não tiver uma VPS, explique como escolher uma e como dar acesso por SSH.

Confirme comigo se quero criar uma caixa nova ou atualizar uma que já existe. Para criar, use o clone Git e o modo nova do preparador. Se a máquina já tiver outra caixa, escolha outra pasta de projetos, outro nome e outras portas. Cada caixa usa seus próprios dados, login e token do bot. Para atualizar, confirme qual caixa é o alvo, preserve a configuração dela e use git pull --ff-only se o código já estiver em um clone. Se a caixa veio de uma cópia de arquivos, apresente a migração para clone antes de trocar qualquer pasta.

Para cada recurso, mostre em linguagem simples se está no projeto, se está instalado na VPS, se está ligado e o que falta para funcionar. Confira Codex pela assinatura, bot do Telegram, voz (Edge, Kokoro, ElevenLabs e Fish), avatar HeyGen, transcrição Groq, fila e painel do yt-pub-x3, horários, publicação e acesso privado. Faça o diagnóstico sem imprimir credenciais. Diga também quais etapas ainda dependem de GPU, download do YouTube, navegador ou outros serviços.

Use uma única instalação Docker com os recursos disponíveis para ativar um por vez. Sugira os limites de CPU e RAM conforme a VPS. Comece com horários e publicação automática desligados. Deixe os serviços opcionais desligados até eu escolher quais ativar. Ofereça baixar o modelo local do Kokoro na instalação ou depois, com a minha autorização e sem ativar a voz automaticamente.

Mostre o que você pretende instalar ou atualizar e aguarde meu OK. Em uma VPS que já tem a caixa, preserve os dados, as filas, os logins e as configurações que já funcionam. Use os meus caminhos e a minha lista de chats autorizados. O bot da VPS precisa de um token próprio.

Depois do meu OK, instale ou atualize a caixa, teste uma etapa de IA de cada robô pelo Codex dentro do Docker e me mostre o resultado de cada teste. Informe separadamente o que ficou instalado, o que foi ativado e o que ficou pendente.
