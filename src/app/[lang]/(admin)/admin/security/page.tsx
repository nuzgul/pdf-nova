import { getAdminText } from '@/features/admin/i18n';
import { adminPage } from '@/features/admin/server';
import { BarChart, Badge, Card, NoAccess, PageHeader, Table, Td } from '@/features/admin/ui';
import { fmt } from '@/i18n/format';
import { listMembers } from '@/services/admin/team';
import { getPublicAuthInfo } from '@/services/auth/instance';
import { readSecurityEvents, SECURITY_EVENT_TYPES } from '@/services/security/events';
import { ALERT_THRESHOLDS, buildSecurityReport } from '@/services/security/report';
import { processingErrorsByCode, refusedAdminActions } from '@/services/security/queries';
import { captchaEnabled } from '@/services/security/turnstile';

export default async function AdminSecurity() {
  const admin = await adminPage('security.read');
  if (!admin) return <NoAccess />;
  const { t, f } = await getAdminText('admin-security');
  const { db } = admin;

  const admins = listMembers(db).filter((m) => m.status === 'active');
  const withTwoFactor = admins.filter((m) => m.twoFactorEnabled).length;
  const turnstile = captchaEnabled();
  const report = buildSecurityReport(readSecurityEvents(db, 30), {
    turnstileConfigured: turnstile,
    adminsWithout2fa: admins.length - withTwoFactor,
  });

  const errorsByCode = processingErrorsByCode(db);
  const refused = refusedAdminActions(db);

  const alertText = (a: (typeof report.alerts)[number]) => {
    if (a.kind === 'turnstile-missing') return t.alerts.turnstileMissing;
    if (a.kind === 'admin-without-2fa') return fmt(t.alerts.adminWithout2fa, { count: f.num(a.count) });
    return fmt(a.threshold === 0 ? t.alerts.capacity : t.alerts.threshold, {
      label: t.events[a.type].label,
      count: f.num(a.count),
      threshold: f.num(a.threshold),
    });
  };
  const h = t.counters.head;
  const c = t.config;
  const flag = (on: boolean, off: string) => <Badge tone={on ? 'ok' : 'warn'}>{on ? c.on : off}</Badge>;

  return (
    <>
      <PageHeader title={t.title} intro={t.intro} />
      <div className="grid gap-3">
        <Card title={t.alerts.title}>
          {report.alerts.length === 0 ? (
            <p className="text-body-sm">
              <Badge tone="ok">{t.alerts.none}</Badge>
            </p>
          ) : (
            <ul className="space-y-2 text-body-sm">
              {report.alerts.map((a) => (
                <li key={a.kind === 'threshold' ? a.type : a.kind}>
                  <Badge tone="bad">{alertText(a)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className="grid gap-3 lg:grid-cols-3">
          <Card title={t.counters.title} className="lg:col-span-2">
            <Table head={[h.event, h.today, h.d7, h.d30, h.last]}>
              {SECURITY_EVENT_TYPES.map((type) => {
                const x = report.totals[type];
                const limit = ALERT_THRESHOLDS[type];
                return (
                  <tr key={type}>
                    <Td>
                      {t.events[type].label}
                      <span className="block text-label-sm text-on-surface-variant">
                        {t.events[type].hint}
                      </span>
                    </Td>
                    <Td className={limit !== undefined && x.today > limit ? 'font-medium text-error' : ''}>
                      {f.num(x.today)}
                    </Td>
                    <Td>{f.num(x.d7)}</Td>
                    <Td>{f.num(x.d30)}</Td>
                    <Td className="whitespace-nowrap">{x.lastAt ? f.date(x.lastAt) : t.counters.never}</Td>
                  </tr>
                );
              })}
            </Table>
            <p className="mt-3 text-label-sm text-on-surface-variant">{t.privacy}</p>
          </Card>
          <div className="grid content-start gap-3">
            <Card title={c.title}>
              <dl className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 text-body-sm">
                <dt>{c.turnstile}</dt>
                <dd>{flag(turnstile, c.notConfigured)}</dd>
                <dt>{c.smtp}</dt>
                <dd>{flag(getPublicAuthInfo().canSendEmail, c.notConfigured)}</dd>
                <dt>{c.admins}</dt>
                <dd>
                  {admins.length === 0 ? (
                    <Badge tone="warn">{c.noAdmins}</Badge>
                  ) : (
                    <Badge tone={withTwoFactor === admins.length ? 'ok' : 'bad'}>
                      {fmt(c.adminsValue, { with: f.num(withTwoFactor), total: f.num(admins.length) })}
                    </Badge>
                  )}
                </dd>
              </dl>
            </Card>
            <Card title={t.chart.title}>
              <BarChart data={report.series} label={t.chart.label} />
            </Card>
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <Card title={t.errors.title}>
            <Table head={[t.errors.head.code, t.errors.head.count]} empty={t.errors.empty}>
              {errorsByCode.map((r) => (
                <tr key={r.code}>
                  <Td>
                    <span className="font-mono text-label-sm" dir="ltr">
                      {r.code}
                    </span>
                  </Td>
                  <Td>{f.num(r.n)}</Td>
                </tr>
              ))}
            </Table>
          </Card>
          <Card title={t.audit.title}>
            <Table
              head={[t.audit.head.time, t.audit.head.admin, t.audit.head.action, t.audit.head.result]}
              empty={t.audit.empty}
            >
              {refused.map((r) => (
                <tr key={r.id}>
                  <Td className="whitespace-nowrap">{f.date(r.at)}</Td>
                  <Td>{r.actor_email ? <bdi>{r.actor_email}</bdi> : '—'}</Td>
                  <Td>
                    <span className="font-mono text-label-sm" dir="ltr">
                      {r.action}
                    </span>
                  </Td>
                  <Td>
                    <Badge tone={r.result === 'denied' ? 'warn' : 'bad'}>
                      {t.audit.result[r.result as 'denied' | 'error'] ?? r.result}
                    </Badge>
                  </Td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>
      </div>
    </>
  );
}
