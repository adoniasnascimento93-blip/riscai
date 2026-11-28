# Riscai 🎨

Jogo de desenho e adivinhação para salas privadas de até 10 pessoas.

## O que já está implementado
- Criar sala privada e compartilhar código.
- Entrar em sala pelo código.
- Lista de jogadores e anfitrião.
- Início de partida pelo anfitrião.
- Sorteio de desenhista e palavra.
- Quadro de desenho sincronizado pelo Firebase Realtime Database.
- Chat de palpites e pontuação por acerto.
- Cronômetro de 60 segundos e troca de desenhista.

## Configuração para jogar online

O site usa Firebase Authentication (login anônimo) e Firebase Realtime Database. Configure uma vez:

1. Acesse https://console.firebase.google.com/ e crie um projeto.
2. Em **Authentication > Sign-in method**, ative **Anonymous**.
3. Em **Realtime Database**, crie um banco de dados e copie a URL (databaseURL).
4. Nas configurações do projeto, adicione um app Web e copie a configuração Firebase.
5. Abra o Riscai, cole o objeto de configuração JSON na janela **Conectar o Riscai** e clique em **Conectar**.

A configuração Web é pública por natureza, mas as regras do banco precisam exigir autenticação. Para teste inicial, em Realtime Database > Rules, use:

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

**Atenção:** essas regras permitem que qualquer usuário autenticado leia e escreva no banco inteiro. Use somente para protótipo/teste com pessoas conhecidas. Antes de abrir ao público, substitua por regras que validem acesso por sala, participantes e anfitrião.

## Publicar
Ative **Settings > Pages** no GitHub, escolha a branch `main` e a pasta `/(root)`. O GitHub exibirá o endereço publicado.

## Observações
- O jogo exige internet e configuração do Firebase.
- Esta é uma primeira versão de testes. Ainda faltam categorias, moderação, reconexão robusta, encerramento amigável e regras de segurança por sala.
