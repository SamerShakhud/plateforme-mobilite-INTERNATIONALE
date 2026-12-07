import { RiAddLine, RiArrowDownLine, RiArrowUpLine, RiHistoryLine, RiPlayLine } from '@remixicon/react'
import { useId, useState } from 'react'
import { Link } from 'react-router'

import { Card } from '@/components/Card'
import { PageBody, PageHeader } from '@/components/layout/PageHeader'
import * as Badge from '@/components/ui/badge'
import * as Button from '@/components/ui/button'
import * as StatusBadge from '@/components/ui/status-badge'
import * as Switch from '@/components/ui/switch'
import { ACTIVE_CONFIG, SAVED_CONFIGS, type Criterion, type RulesConfig } from '@/data/rules'

// Human readable list of what the draft changes compared to the active configuration.
function describeChanges(base: RulesConfig, draft: RulesConfig) {
  const changes: string[] = []
  for (const criterion of draft.criteria) {
    const before = base.criteria.find((c) => c.id === criterion.id)
    if (!before) {
      changes.push(`+ Added criterion "${criterion.name}"${criterion.active ? '' : ' (inactive)'}`)
      continue
    }
    if (before.weight !== criterion.weight) changes.push(`~ ${criterion.name} weight ${before.weight}% to ${criterion.weight}%`)
    if (before.active !== criterion.active) changes.push(`~ ${criterion.name} ${criterion.active ? 'enabled' : 'disabled'}`)
  }
  for (const cutoff of draft.cutoffs) {
    const before = base.cutoffs.find((c) => c.id === cutoff.id)
    if (before && before.active !== cutoff.active) changes.push(`~ Cut-off "${cutoff.label}" ${cutoff.active ? 'on' : 'off'}`)
  }
  if (draft.tieBreaks.join() !== base.tieBreaks.join()) changes.push('~ Tie-break order changed')
  return changes
}

export function RulesPage() {
  const [draft, setDraft] = useState<RulesConfig>(ACTIVE_CONFIG)
  const [message, setMessage] = useState('')
  const totalId = useId()

  const total = draft.criteria.filter((c) => c.active).reduce((sum, c) => sum + c.weight, 0)
  const totalIsValid = total === 100
  const changes = describeChanges(ACTIVE_CONFIG, draft)

  function updateCriterion(id: string, patch: Partial<Criterion>) {
    setDraft((current) => ({
      ...current,
      criteria: current.criteria.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }))
  }

  function addCriterion() {
    setDraft((current) => {
      const count = current.criteria.filter((c) => c.id.startsWith('custom-')).length + 1
      return {
        ...current,
        criteria: [
          ...current.criteria,
          {
            id: `custom-${count}`,
            name: `Custom criterion ${count}`,
            description: 'Custom criterion · not saved yet',
            weight: 0,
            active: false,
          },
        ],
      }
    })
  }

  function moveTieBreak(index: number, offset: -1 | 1) {
    setDraft((current) => {
      const next = [...current.tieBreaks]
      ;[next[index], next[index + offset]] = [next[index + offset], next[index]]
      return { ...current, tieBreaks: next }
    })
  }

  return (
    <>
      <PageHeader
        title="Allocation rules"
        description="Set weights, cut-offs and tie-breaks. Every saved configuration is versioned and can be replayed exactly."
        actions={
          <>
            <Button.Root asChild variant="neutral" mode="stroke" size="medium">
              <a href="#saved-configurations">
                <Button.Icon as={RiHistoryLine} />
                Version history
              </a>
            </Button.Root>
            <Button.Root asChild variant="primary" mode="filled" size="medium">
              <Link to="/admin/simulations">
                <Button.Icon as={RiPlayLine} />
                Run simulation
              </Link>
            </Button.Root>
          </>
        }
      />

      <PageBody className="gap-6 pt-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <Card
            title="Scoring criteria"
            aside={
              <Button.Root variant="neutral" mode="stroke" size="xsmall" onClick={addCriterion}>
                <Button.Icon as={RiAddLine} />
                Add criterion
              </Button.Root>
            }
          >
            <p className="-mt-3 text-paragraph-xs text-text-sub-600">
              Each student gets a score out of 100 per destination. Active weights must total 100%.
            </p>
            <ul>
              {draft.criteria.map((criterion) => (
                <li key={criterion.id} className="flex flex-wrap items-center gap-4 border-t border-stroke-soft-200 py-3.5">
                  <div className="min-w-40 flex-1">
                    <p className="text-label-sm text-text-strong-950">{criterion.name}</p>
                    <p className="text-paragraph-xs text-text-sub-600">{criterion.description}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div aria-hidden className="h-1.5 w-40 overflow-hidden rounded-full bg-bg-soft-200">
                      <div
                        className="h-full rounded-full bg-primary-base"
                        style={{ width: `${criterion.active ? criterion.weight : 0}%` }}
                      />
                    </div>
                    <label className="relative">
                      <span className="sr-only">{criterion.name} weight, in percent</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={100}
                        value={criterion.weight}
                        aria-invalid={!totalIsValid && criterion.active}
                        aria-describedby={totalIsValid ? undefined : totalId}
                        onChange={(event) =>
                          updateCriterion(criterion.id, {
                            weight: Math.min(100, Math.max(0, Math.round(Number(event.target.value) || 0))),
                          })
                        }
                        className="h-8 w-16 rounded-lg border border-stroke-soft-200 bg-bg-white-0 pr-6 pl-2.5 text-right text-label-sm text-text-strong-950 [appearance:textfield] aria-[invalid=true]:border-error-base [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <span aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-label-sm text-text-strong-950">
                        %
                      </span>
                    </label>
                  </div>
                  <Switch.Root
                    aria-label={`Use ${criterion.name}`}
                    checked={criterion.active}
                    onCheckedChange={(active) => updateCriterion(criterion.id, { active })}
                  />
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stroke-soft-200 pt-3">
              <span className="text-label-sm text-text-strong-950">Total weight</span>
              <StatusBadge.Root variant="light" status={totalIsValid ? 'completed' : 'failed'}>
                <StatusBadge.Dot />
                {total}% · {totalIsValid ? 'valid' : 'invalid'}
              </StatusBadge.Root>
              {!totalIsValid && (
                <p id={totalId} className="w-full text-paragraph-xs text-error-dark">
                  Active weights add up to {total}%. Change them so the total is exactly 100%.
                </p>
              )}
            </div>
          </Card>

          <Card title="Eligibility cut-offs">
            <p className="-mt-3 text-paragraph-xs text-text-sub-600">
              Students who fail a cut-off are not considered for that destination. The reason is shown in their result.
            </p>
            <ul className="flex flex-col gap-4">
              {draft.cutoffs.map((cutoff) => (
                <li key={cutoff.id} className="flex items-start gap-2">
                  <Switch.Root
                    id={`cutoff-${cutoff.id}`}
                    aria-describedby={`cutoff-${cutoff.id}-description`}
                    checked={cutoff.active}
                    onCheckedChange={(active) =>
                      setDraft((current) => ({
                        ...current,
                        cutoffs: current.cutoffs.map((c) => (c.id === cutoff.id ? { ...c, active } : c)),
                      }))
                    }
                  />
                  <div>
                    <label htmlFor={`cutoff-${cutoff.id}`} className="text-label-sm text-text-strong-950">
                      {cutoff.label}
                    </label>
                    <p id={`cutoff-${cutoff.id}-description`} className="text-paragraph-xs text-text-sub-600">
                      {cutoff.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Tie-break order">
            <p className="-mt-3 text-paragraph-xs text-text-sub-600">
              Used when two students have the same score for a destination.
            </p>
            <ol className="flex flex-col gap-2.5">
              {draft.tieBreaks.map((rule, index) => (
                <li key={rule} className="flex items-center gap-3 rounded-10 bg-bg-weak-50 py-1.5 pr-1.5 pl-3">
                  <span className="flex size-5.5 shrink-0 items-center justify-center rounded-full bg-primary-lighter text-label-sm text-primary-dark">
                    {index + 1}
                  </span>
                  <span className="flex-1 text-paragraph-sm text-text-strong-950">{rule}</span>
                  <Button.Root
                    variant="neutral"
                    mode="ghost"
                    size="xsmall"
                    className="w-8 px-0"
                    aria-label={`Move "${rule}" up`}
                    disabled={index === 0}
                    onClick={() => moveTieBreak(index, -1)}
                  >
                    <Button.Icon as={RiArrowUpLine} />
                  </Button.Root>
                  <Button.Root
                    variant="neutral"
                    mode="ghost"
                    size="xsmall"
                    className="w-8 px-0"
                    aria-label={`Move "${rule}" down`}
                    disabled={index === draft.tieBreaks.length - 1}
                    onClick={() => moveTieBreak(index, 1)}
                  >
                    <Button.Icon as={RiArrowDownLine} />
                  </Button.Root>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-4 lg:w-85">
          <Card
            title={`Configuration v${ACTIVE_CONFIG.version + 1}`}
            aside={
              <StatusBadge.Root variant="light" status="pending">
                <StatusBadge.Dot />
                Draft
              </StatusBadge.Root>
            }
            className="gap-3"
          >
            <p className="text-paragraph-sm text-text-sub-600">
              Based on v{ACTIVE_CONFIG.version} (active).{' '}
              {changes.length === 0
                ? 'No changes yet.'
                : `${changes.length} unsaved ${changes.length === 1 ? 'change' : 'changes'}:`}
            </p>
            {changes.length > 0 && (
              <ul className="flex flex-col gap-1 text-paragraph-xs text-text-strong-950">
                {changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            )}
            <div className="flex gap-2">
              <Button.Root
                variant="neutral"
                mode="stroke"
                size="small"
                className="flex-1"
                disabled={changes.length === 0}
                onClick={() => {
                  setDraft(ACTIVE_CONFIG)
                  setMessage('')
                }}
              >
                Discard
              </Button.Root>
              <Button.Root
                variant="primary"
                mode="filled"
                size="small"
                className="flex-1"
                disabled={changes.length === 0 || !totalIsValid}
                onClick={() => setMessage('Saving configurations is not connected yet.')}
              >
                Save as v{ACTIVE_CONFIG.version + 1}
              </Button.Root>
            </div>
            <p role="status" className="text-paragraph-xs text-text-sub-600">
              {message}
            </p>
          </Card>

          <section
            id="saved-configurations"
            aria-labelledby="saved-configurations-title"
            className="scroll-mt-6 rounded-2xl border border-stroke-soft-200 bg-bg-white-0 p-5"
          >
            <h2 id="saved-configurations-title" className="mb-2 text-label-md text-text-strong-950">
              Saved configurations
            </h2>
            <ul>
              {SAVED_CONFIGS.map((config) => (
                <li key={config.version} className="flex items-center gap-2 border-t border-stroke-soft-200 py-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 text-label-sm text-text-strong-950">
                      Configuration v{config.version}
                      {config.active && (
                        <Badge.Root variant="lighter" color="green" size="small">
                          Active
                        </Badge.Root>
                      )}
                    </div>
                    <p className="text-paragraph-xs text-text-sub-600">
                      {config.savedOn} · {config.criteria} criteria
                    </p>
                  </div>
                  <Link
                    to={`/admin/simulations?config=v${config.version}`}
                    className="text-label-xs text-primary-dark hover:underline"
                  >
                    Replay<span className="sr-only"> configuration v{config.version}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </PageBody>
    </>
  )
}
