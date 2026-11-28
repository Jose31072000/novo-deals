# NOVO DEALS

Sitio web estático y gratuito con las ofertas de tiendas de segunda mano de Austin, Texas: "Ofertas de hoy" (se calculan en el navegador con la fecha de Austin), directorio de tiendas, calendario semanal y registro de alertas / lista de espera. Español e inglés.

**NOVO DEALS no tiene afiliación con ninguna de las tiendas mencionadas.** Cada dato lleva un estado (verificado en la fuente oficial / de tercero / pendiente) y un enlace a su fuente con la fecha en que se consultó.

Sin build: HTML, CSS y JavaScript planos. Hospedaje: GitHub Pages. Base de datos: Supabase (proyecto `novo-ai-base`), solo para el registro.

## Ver en local

```bash
python3 -m http.server 8000
```

Abre http://localhost:8000.

## Cómo actualizar los datos

Todo el contenido vive en `data/datos.json`:

- `fuentes`: id → nombre, URL, tipo y fecha de consulta.
- `operadores`: Goodwill, Texas Thrift, Thrift Town, Salvation Army, Habitat ReStore, APA! Thrift, Savers.
- `reglas`: descuentos. `dias` (0=domingo … 6=sábado), `fecha` (una fecha) o `segundo_sabado`; `aplica_a`: `tiendas` o `outlets`; `estado`: `oficial`, `tercero` o `pendiente`; `fuente`: lista de ids de `fuentes`.
- `tiendas`: dirección, teléfono, horario y estado de cada local.

Reglas: no inventar nada. Si un dato no se puede comprobar en una página pública, déjalo con `"estado": "pendiente"`. Al reverificar, actualiza `consultada` en `fuentes` y `meta.verificado_el`. Respeta robots.txt y las condiciones de cada sitio; no uses cuentas ni scraping con login.

## Registro (lista de espera)

`index.html` → formulario → `supabase-js` (`vendor/supabase.js`, v2.119.2, copia local) → `INSERT` en `public.waitlist_novo_deals` con la **publishable key** (pública por diseño, en `js/config.js`). Nunca pongas la service role ni la secret key en este repo.

Seguridad en la base (`supabase/migrations/…create_waitlist_novo_deals.sql`): RLS activo; `anon` solo puede insertar (GRANT por columna), con `consentimiento = true` y formatos validados; no puede leer, editar ni borrar. Correo único (sin distinguir mayúsculas).

### Ver los registros

Dashboard → Table Editor → `waitlist_novo_deals`: https://supabase.com/dashboard/project/fcdazcraittxldugzhyd/editor — o en el SQL Editor:

```sql
select email, zip_code, intereses, idioma, fuente, created_at
from public.waitlist_novo_deals
order by created_at desc;
```

## Pendiente

- Publicar un correo de contacto en `privacidad.html` antes de enviar el primer aviso.
- Revisión legal del aviso de privacidad.
- Quitar `noindex` (meta robots en cada HTML y `robots.txt`) cuando se quiera promover el sitio.
