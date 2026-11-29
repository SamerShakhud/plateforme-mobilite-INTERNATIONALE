import { RiHistoryLine, RiPlayLine } from '@remixicon/react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'

import { Card } from '@/components/Card'
import { PageBody, PageHeader } from '@/components/layout/PageHeader'
import * as Badge from '@/components/ui/badge'
import * as Button from '@/components/ui/button'
import * as Select from '@/components/ui/select'
import { SAVED_CONFIGS } from '@/data/rules'
import { ALGORITHMS, METRICS, RANK_DISTRIBUTION, RECENT_RUNS, SCENARIOS } from '@/data/simulations'

const CHART_HEIGHT = 150
const chartMax = Math.max(...RANK_DISTRIBUTION.flatMap((row) => [row.a, row.b]))

export function SimulationsPage() {
  const [params, setParams] = useSearchParams()
  const [scenario, setScenario] = useState<string>('tokyo-over-demanded')
  const [message, setMessage] = useState('')
  const activeVersion = SAVED_CONFIGS.find((c) => c.active)?.version ?? 1
  const config = params.get('config') ?? `v${activeVersion}`

  const notConnected = () => setMessage('Running and publishing simulations is not connected yet.')

  return (
    <>
      <PageHeader
        title="Simulations"
        description="Run an allocation on the generated cohort and compare both algorithms before publishing results."
        actions={
          <>
            <Button.Root variant="neutral" mode="stroke" size="medium" onClick={notConnected}>
              <Button.Icon as={RiHistoryLine} />
              Regenerate students
            </Button.Root>
            <Button.Root variant="primary" mode="filled" size="medium" onClick={notConnected}>
              <Button.Icon as={RiPlayLine} />
              Run both algorithms
            </Button.Root>
          </>
        }
      />

      <PageBody className="gap-5 pt-6">
        <div className="flex flex-wrap items-center gap-3">
          <Select.Root
            size="small"
            value={config}
            onValueChange={(value) => setParams({ config: value }, { replace: true })}
          >
            <Select.Trigger className="w-auto min-w-[210px] text-text-sub-600">
              Rules:
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              {SAVED_CONFIGS.map((c) => (
                <Select.Item key={c.version} value={`v${c.version}`}>
                  v{c.version}
                  {c.active ? ' (active)' : ''}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>

          <Select.Root size="small" value="2027">
            <Select.Trigger className="w-auto min-w-[340px] text-text-sub-600">
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              <Select.Item value="2027">Cohort 2027 · seed 2027 · 1,000 students</Select.Item>
            </Select.Content>
          </Select.Root>

          <Select.Root size="small" value={scenario} onValueChange={setScenario}>
            <Select.Trigger className="w-auto min-w-[290px] text-text-sub-600">
              Scenario:
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              {Object.entries(SCENARIOS).map(([value, label]) => (
                <Select.Item key={value} value={value}>
                  {label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>

          <p className="ml-auto text-paragraph-xs text-text-muted">Last run 12 Mar 2027, 14:02</p>
        </div>

        <p role="status" className="text-paragraph-sm text-text-sub-600 empty:hidden">
          {message}
        </p>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-5">
            <Card
              title="Algorithm comparison"
              aside={
                <Badge.Root variant="lighter" color="gray" size="medium">
                  Sample figures
                </Badge.Root>
              }
              className="gap-3 pb-2"
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-left">
                  <thead>
                    <tr className="text-subheading-xs text-text-muted uppercase">
                      <th scope="col" className="rounded-l-lg bg-bg-weak-50 px-3 py-2 font-medium">
                        Metric
                      </th>
                      <th scope="col" className="bg-bg-weak-50 px-3 py-2 font-medium">
                        {ALGORITHMS.a.long}
                      </th>
                      <th scope="col" className="rounded-r-lg bg-bg-weak-50 px-3 py-2 font-medium">
                        {ALGORITHMS.b.long}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="text-paragraph-sm">
                    {METRICS.map((metric) => (
                      <tr key={metric.label} className="border-b border-stroke-soft-200">
                        <th scope="row" className="p-3 font-normal text-text-sub-600">
                          {metric.label}
                        </th>
                        {(['a', 'b'] as const).map((algorithm) => (
                          <td key={algorithm} className="p-3 text-label-sm text-text-strong-950">
                            <div className="flex items-center gap-1.5">
                              {metric[algorithm]}
                              {metric.better === algorithm && (
                                <Badge.Root variant="lighter" color="green" size="small">
                                  Better
                                </Badge.Root>
                              )}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="pt-1 pb-2 text-paragraph-xs text-text-sub-600">
                Stability is checked automatically: a blocking pair is a student and a destination that would both
                prefer each other over their current match.
              </p>
            </Card>

            <Card
              title="Which wish did students get?"
              aside={
                <div aria-hidden className="flex gap-4 text-paragraph-xs text-text-sub-600">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-xs bg-primary-base" />
                    {ALGORITHMS.a.short}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-xs bg-feature-base" />
                    {ALGORITHMS.b.short}
                  </span>
                </div>
              }
            >
              <div aria-hidden className="flex items-end gap-6">
                {RANK_DISTRIBUTION.map((row) => (
                  <div key={row.rank} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex items-end gap-1">
                      {(['a', 'b'] as const).map((algorithm) => (
                        <div key={algorithm} className="flex flex-col items-center gap-1">
                          <span className="text-paragraph-xs text-text-sub-600">{row[algorithm].toFixed(1)}</span>
                          <div
                            className={`w-7 rounded-t ${algorithm === 'a' ? 'bg-primary-base' : 'bg-feature-base'}`}
                            style={{ height: `${(row[algorithm] / chartMax) * CHART_HEIGHT}px` }}
                          />
                        </div>
                      ))}
                    </div>
                    <span className="text-label-sm text-text-strong-950">{row.rank}</span>
                  </div>
                ))}
              </div>
              <table className="sr-only">
                <caption>Percentage of students by wish rank obtained</caption>
                <thead>
                  <tr>
                    <th scope="col">Wish obtained</th>
                    <th scope="col">{ALGORITHMS.a.long}</th>
                    <th scope="col">{ALGORITHMS.b.long}</th>
                  </tr>
                </thead>
                <tbody>
                  {RANK_DISTRIBUTION.map((row) => (
                    <tr key={row.rank}>
                      <th scope="row">{row.rank}</th>
                      <td>{row.a}%</td>
                      <td>{row.b}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-paragraph-xs text-text-muted">% of students, values shown on each bar</p>
            </Card>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-4 lg:w-80">
            <Card title="Recent runs" className="gap-2">
              <ul>
                {RECENT_RUNS.map((run) => (
                  <li key={run.id} className="flex items-center gap-2 border-t border-stroke-soft-200 py-3">
                    <div className="flex-1">
                      <p className="text-label-sm text-text-strong-950">
                        Run #{run.id} · {run.algorithm}
                      </p>
                      <p className="text-paragraph-xs text-text-sub-600">
                        v{run.config} · {run.duration} · {run.date}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setParams({ config: `v${run.config}` }, { replace: true })}
                      className="text-label-xs text-primary-dark hover:underline"
                    >
                      Replay<span className="sr-only"> run #{run.id}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>

            <section aria-labelledby="publish" className="flex flex-col gap-3 rounded-2xl border border-stroke-soft-200 bg-bg-weak-50 p-5">
              <h2 id="publish" className="text-label-md text-text-strong-950">
                Publish results
              </h2>
              <p className="text-paragraph-sm text-text-sub-600">
                Students will see their destination and the explanation for each wish. Publishing locks run #
                {RECENT_RUNS[0].id}.
              </p>
              <Button.Root variant="primary" mode="filled" size="small" onClick={notConnected}>
                Publish run #{RECENT_RUNS[0].id}
              </Button.Root>
            </section>
          </div>
        </div>
      </PageBody>
    </>
  )
}
