# Runbook de entrega — Creador de Packs

Guía paso a paso para **desplegar** la app e **instalarla en la tienda de un tester** (una tienda fuera de tu organización).

> Prerrequisitos: Shopify CLI instalado y sesión iniciada (ya lo tienes). La tienda del tester debe tener la **feature de bundles** (incluida en casi todos los planes).

## ✅ Pre-flight (ya hecho)
- [x] `tsc --noEmit` limpio.
- [x] Scopes correctos: `read_products, read_inventory, write_products`.
- [x] Nombre de la app: **"Creador de Packs"**.
- [x] Código sin archivos muertos.
- [x] Extension-only (sin backend) → la IP allowlist se resuelve con "bloquear todo".

## 1. Desplegar la versión
En tu terminal:

```powershell
cd "C:\Users\PC\Documents\app stock\packs-app"
shopify app deploy
```

- Te pedirá confirmar que publicas una nueva versión (y, como cambió el nombre, confirmar el cambio de configuración). Acepta.
- Al terminar, la versión queda **publicada y alojada por Shopify**.

## 2. IP allowlist → "bloquear todas las direcciones"  *(obligatorio desde 20-nov-2026)*
La app es extension-only y solo usa *direct API access*, que Shopify **nunca** bloquea → basta con bloquear todo:

1. Dev Dashboard → tu app → **Settings → IP allowlist → Manage**.
2. Elige la política que **bloquea todas las peticiones**.
3. **Run test** → **Guardar** y confirmar.

## 3. Elegir distribución **Custom**  *(⚠️ irreversible)*
1. Dev Dashboard → tu app (**Home**) → tarjeta **Distribution** → **Select distribution method**.
2. Elige **Custom** → confirma. *(Una App Home UI extension solo admite custom; nunca App Store.)*

## 4. Generar el enlace de instalación
1. En la misma tarjeta → **Manage custom install link**.
2. Escribe el dominio de la tienda del tester: `xxxx.myshopify.com`.
3. (Opcional) Desmarca *Allow multi-store installs* para limitarlo a esa tienda.
4. **Generate link** → copia el enlace.

## 5. Enviar e instalar
- Envía el enlace al tester (p. ej. por email).
- Lo abre **con sesión iniciada en su admin**, pulsa instalar y **aprueba los permisos**.
- Le aparece en **Apps → Creador de Packs**.

## Qué decirle al tester
- Abre **Apps → Creador de Packs**.
- Busca productos → añade 2+ como componentes → ponle nombre y precio → **crea el pack**.
- Para ver los componentes de un pack, usa la pestaña **"Mis packs"** *(el panel normal del producto no los muestra; es lo esperado)*.
- Para probar el descuento de stock: **activa** el pack y haz un **pedido de prueba** → baja el stock de los componentes.

## Notas
- **Varias tiendas de distinta organización** → un enlace **por tienda** (repite pasos 4-5).
- **Actualizar** la app más adelante: repite `shopify app deploy`; los testers reciben la nueva versión.
- Detalle ampliado de los pasos en [`../README.md`](../README.md) §6.

---
_Antiguo "Partner Dashboard" = ahora "Dev Dashboard"._
