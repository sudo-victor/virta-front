# 🏥 White-Label Frontend – Virta / Saúde Plus

Frontend multi-tenant desenvolvido em **Next.js 15 (App Router)**, configurado para rodar com **Bun**.
Cada tenant (marca) possui seu próprio arquivo de configuração, permitindo alterar cores, textos e logos **sem rebuild**.

---

## 🚀 Stack

* **Next.js 15**
* **TypeScript**
* **Tailwind CSS**
* **Bun 1.x**
* **Configs JSON por tenant (runtime)**

---

## 📂 Estrutura

```
app/                 # Rotas e layouts do App Router
lib/                 # Utilitários e carregamento de config
public/tenants/      # Configurações de cada tenant
styles/              # Estilos globais
proxy.ts             # Detecta tenant (novo padrão Next)
.env.local           # Variáveis de ambiente
```

---

## ⚙️ Configuração

Cada tenant possui um `config.json` em `public/tenants/<tenant>/`.
A variável `TENANT` define o tenant padrão em desenvolvimento.

**.env.local**

```bash
TENANT=axia
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

---

## 🧪 Desenvolvimento

```bash
bun install
bun run dev
```

Acesse:

```
http://localhost:3000/?tenant=virta
http://localhost:3000/?tenant=saudeplus
```

> Ou defina `TENANT=saudeplus` no `.env.local`.

---

## 🧱 Conceito

* Base única de código.
* Temas e conteúdos variáveis por tenant em tempo de execução.
* Proxy resolve tenant via subdomínio ou parâmetro.
* Ideal para MVPs white-label simples e escaláveis.

---

## 🧰 Scripts

```bash
bun run dev       # desenvolvimento
bun run build     # build de produção
bun run start     # servidor em produção
```
