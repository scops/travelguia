# Setup en GitHub Codespaces (curso IA + agentes · módulo 3)

Sigue estos 5 pasos. Tiempo estimado: **3 minutos**.

> ⚠️ En este Codespace **NO usamos MCPs**. Si algo te pide instalar o configurar un MCP, ignóralo. Trabajamos solo con el SDK de Anthropic + Claude Code CLI.

---

## 1. Crea tu Codespace desde el template

1. Entra al repo del curso en GitHub.
2. Pulsa el botón verde **`Use this template`** → **`Open in a codespace`**.
   - (Si ves `Code` → `Codespaces` → `Create codespace on main`, también vale.)
3. Espera 1–2 minutos a que el contenedor se construya. Verás la consola instalando Python, Node, `claude-code` y los paquetes Python.
4. Cuando aparezca el prompt `vscode ➜ /workspaces/travelguia $`, estás dentro.

## 2. Pon tu `ANTHROPIC_API_KEY` (haz las 2 cosas)

Tu clave personal te la das tú mismo desde [console.anthropic.com](https://console.anthropic.com/settings/keys).

**A) Como variable de entorno en tu terminal actual** (necesario para `claude` CLI):

```bash
export ANTHROPIC_API_KEY="sk-ant-...tu-clave-aqui..."
```

**B) En un archivo `.env`** (necesario para los scripts Python del curso):

```bash
cp .env.example .env
# Edita .env con el editor de VS Code y pega tu clave en ANTHROPIC_API_KEY=
```

## 3. Verifica que Claude Code arranca

```bash
claude --version
claude
```

- `claude --version` debe imprimir un número de versión.
- `claude` (sin argumentos) abre el chat interactivo. Sal con `/exit` o `Ctrl+C`.

## 4. Si Claude te pide hacer login OAuth

Eso significa que la variable de entorno no estaba puesta **antes** de lanzar `claude`. No hagas el OAuth. En su lugar:

```bash
# 1. Sal del prompt de Claude (Ctrl+C)
# 2. Vuelve a exportar la clave
export ANTHROPIC_API_KEY="sk-ant-...tu-clave..."
# 3. Ahora sí, lanza claude
claude
```

> Truco: si no quieres exportarla cada vez, añádela al final de `~/.bashrc` con `echo 'export ANTHROPIC_API_KEY="sk-ant-..."' >> ~/.bashrc` y luego `source ~/.bashrc`. **Solo dentro del Codespace** — nunca en tu máquina compartida.

## 5. Recordatorio: nada de MCPs

Este Codespace no tiene MCPs configurados a propósito. Si en clase ves comandos `mcp__*`, o instrucciones para añadir servidores MCP, **no las ejecutes aquí**. Pregunta al instructor.

---

**¿Listo?** Avisa al instructor y empezamos con el módulo 3.
