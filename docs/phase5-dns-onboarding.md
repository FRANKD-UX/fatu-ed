# FATU.E.D — Phase 5: DNS Onboarding & Production Cutover

**Date**: 2026-11-29
**Status**: Zone created, DNS configured, awaiting nameserver change

---

## 5.1 Cloudflare Zone

| Field | Value |
|---|---|
| **Zone ID** | `7da24cdd8df222c5116c10b8aff7ee94` |
| **Domain** | `fatued.co.za` |
| **Status** | `pending` (awaiting nameserver change) |
| **Plan** | Free Website |
| **Account** | `f037a0201d78ba0ac0429d45a933ad29` |

### Assigned Nameservers

```
anna.ns.cloudflare.com
sonny.ns.cloudflare.com
```

---

## 5.2 DNS Records — Comparison

### Records Preserved from HostAfrica

| Name | Type | Value | Proxy | TTL | Notes |
|---|---|---|---|---|---|
| `ftp.fatued.co.za` | A | `102.218.215.41` | DNS only | 3600 | Existing infrastructure |
| `mail.fatued.co.za` | A | `102.218.215.41` | DNS only | 3600 | Existing infrastructure |
| `pop.fatued.co.za` | A | `102.218.215.41` | DNS only | 3600 | Existing infrastructure |
| `smtp.fatued.co.za` | A | `102.218.215.41` | DNS only | 3600 | Existing infrastructure |
| `fatued.co.za` (apex) | TXT | `v=spf1 +a +mx +include...` | DNS only | 3600 | Preserved SPF policy |

### Records Replaced by Workers Custom Domains

| Name | Type | Old Value | New | Notes |
|---|---|---|---|---|
| `fatued.co.za` (apex) | A | `102.218.215.41` | Cloudflare-managed AAAA `100::` | Routed to Worker via custom domain binding |
| `www.fatued.co.za` | A | `102.218.215.41` | Cloudflare-managed AAAA `100::` | Routed to Worker via custom domain binding |

### No MX Records

Public DNS verification confirms no MX records exist. No MX records were created in the Cloudflare zone. Email hosting status is unknown and separate from this migration.

---

## 5.3 SPF Assessment

The original SPF record is preserved verbatim:

```
v=spf1 +a +mx +include:spf.host-ww.net +include:spf.antispamcloud.com ip4:169.255.59.142 ~all
```

**Post-migration impact**: The `+a` mechanism will resolve to Cloudflare proxy IPs instead of `102.218.215.41`. The `+mx` mechanism is a no-op (no MX records). The `+include` mechanisms continue to work through their delegated SPF policies. The `ip4:169.255.59.142` mechanism is unaffected.

**Recommendation**: If the HostAfrica mail server at `102.218.215.41` is still sending mail, update the SPF to explicitly include `ip4:102.218.215.41` to compensate for the `+a` change. If email has already migrated elsewhere, review and update the SPF accordingly.

---

## 5.4 DNSSEC

| Status | Details |
|---|---|
| Zone DNSSEC | **Disabled** |
| Parent DS records | **None** |
| Recommendation | Enable DNSSEC after cutover is stable. Cloudflare provides the DS record to install at the registrar. |

---

## 5.5 Worker Custom Domain Bindings

| Hostname | Worker | Status | TLS Certificate |
|---|---|---|---|
| `fatued.co.za` | `fatu-ed` | Enabled | Provisioned (`bc0268c5`) |
| `www.fatued.co.za` | `fatu-ed` | Enabled | Provisioned (`5209916c`) |

Cloudflare will auto-provision and renew TLS certificates. HTTPS is enforced by default on the Free plan.

---

## 5.6 www-to-Apex Redirect

The `_redirects` file in Workers Static Assets does **not** support hostname-based redirects. Two options for www→apex redirect:

**Option A (Recommended): Cloudflare Redirect Rules** — After zone activation, create a dynamic redirect in the dashboard:
- If incoming hostname matches `www.fatued.co.za`
- 301 redirect to `https://fatued.co.za` preserving path and query string

**Option B: Worker Script** — Add a small `src/index.ts` Worker script alongside static assets that checks `request.url` hostname and returns a redirect. This changes the architecture from pure static to Worker-based.

---

## 5.7 Wrangler Configuration Notes

The `wrangler.jsonc` does **not** include `workers_dev` or `routes`. Workers Custom Domains are managed through the API (already configured). Future `wrangler deploy` runs will not overwrite the domain bindings — they persist independently.

The current `wrangler.jsonc`:

```jsonc
{
  "name": "fatu-ed",
  "compatibility_date": "2026-11-29",
  "compatibility_flags": ["nodejs_compat"],
  "assets": {
    "directory": "./out",
    "not_found_handling": "404-page"
  },
  "observability": {
    "enabled": true,
    "logs": { "head_sampling_rate": 1 }
  }
}
```

---

## 5.8 HostAfrica Registrar Handover

### Instructions

1. **Log in to HostAfrica** at your registrar control panel
2. Locate the domain `fatued.co.za`
3. Find the **Nameservers** or **DNS Management** section
4. **Replace ALL existing nameservers** with exactly:

   ```
   anna.ns.cloudflare.com
   sonny.ns.cloudflare.com
   ```

5. **Remove** these old nameservers:
   ```
   dan1.host-ww.net
   dan2.host-ww.net
   dan3.host-ww.net
   dan4.host-ww.net
   ```

6. Save changes. DNS propagation typically takes 2–48 hours.

### After Propagation

1. The zone status will change from `pending` to `active` automatically
2. `https://fatued.co.za` will serve the deployed FATU.E.D website
3. `https://www.fatued.co.za` will redirect to `https://fatued.co.za` (after redirect rule is created, see §5.6)
4. FTP, mail, POP, SMTP records remain DNS-only (unchanged)
5. GitHub Pages remains live at `https://frankd-ux.github.io/fatu-ed/`

### Rollback Procedure

If issues occur:
1. Revert nameservers at HostAfrica back to `dan1.host-ww.net` through `dan4.host-ww.net`
2. DNS will revert to HostAfrica's records within TTL (3600 seconds)
3. The original website at `102.218.215.41` will resume serving
4. GitHub Pages continues serving throughout

### Outstanding Permission Requirements

| Requirement | Status |
|---|---|
| Zone creation | ✅ Completed via MCP |
| DNS record import | ✅ Completed via MCP |
| Custom domain binding | ✅ Completed via MCP |
| www-to-apex redirect | ⚠️ Requires Cloudflare dashboard `account-rulesets.read`/`write` scope, or manual dashboard configuration |
| HTTPS enforcement | ✅ Auto-provisioned with custom domain binding |
| Nameserver change at HostAfrica | ⛔ Not executed — awaiting owner approval |

---

## 5.9 Deployment Verification

The Worker (`fatu-ed`) is deployed and serving at:
- **Workers.dev**: `https://fatu-ed.fatu-ed.workers.dev`
- **Custom Domain (post-propagation)**: `https://fatued.co.za`

All six pages verified via HTTP acceptance testing on the workers.dev URL.
