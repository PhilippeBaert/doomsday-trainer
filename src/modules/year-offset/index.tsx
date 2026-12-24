import { useState } from 'react'
import type { TrainingModule } from '../../types'
import { Keypad } from '../../components/Keypad'
import { ScoreBar } from '../../components/ScoreBar'
import { blurOnPointer } from '../../utils/blurOnPointer'
import { useDigitQuiz } from '../../hooks/useDigitQuiz'
import { usePersistentState } from '../../hooks/usePersistentState'
import { formatMethodA, formatMethodB, nextYear, twoDigits, yearOffset } from './logic'

const TWELVES = [0, 12, 24, 36, 48, 60, 72, 84, 96]

function HowTo() {
  return (
    <section className="info" id="year-offset-info">
      <p>
        The offset is what the last two digits of the year add to the century anchor. Whenever a
        result is above 6, take away 7s until it fits.
      </p>

      <h3>Method A: jump to a zero year</h3>
      <p>
        The pattern restarts every 28 years, so <strong>00, 28, 56 and 84</strong> have offset 0.
        From the nearest zero year below yours:
      </p>
      <p className="formula">offset = years past it + (years past it ÷ 4, rounded down)</p>
      <p>
        Example, 67: nearest zero year is 56, so 11 years past. 11 ÷ 4 = 2 leap years. 11 + 2 = 13,
        minus 7 = <strong>6</strong>.
      </p>

      <h3>Method B: multiples of 12</h3>
      <p>Each block of 12 years shifts the doomsday by 1.</p>
      <div className="table-scroll">
        <table>
          <tbody>
            <tr>
              <th scope="row">Year</th>
              {TWELVES.map((y) => (
                <td key={y}>{y}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Offset</th>
              {TWELVES.map((y) => (
                <td key={y}>{yearOffset(y)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p>Then add the leftover years and their leap years (leftover ÷ 4, rounded down).</p>
      <p>
        Example, 67: 60 gives 5, leftover 7, and 7 ÷ 4 = 1. 5 + 7 + 1 = 13, minus 7 ={' '}
        <strong>6</strong>.
      </p>
    </section>
  )
}

function YearOffset() {
  const [settings, setSettings] = usePersistentState('year-offset.settings', { showWorking: true })
  const [infoOpen, setInfoOpen] = useState(false)
  const quiz = useDigitQuiz<number>({ next: nextYear, answerOf: yearOffset })
  const { phase, question: yy } = quiz

  let hint: string
  if (phase === 'idle') hint = 'Space or tap to start'
  else if (phase === 'asking') hint = 'Type or tap the offset'
  else hint = `You answered ${quiz.given} · Space or tap to continue`

  const methodA = yy === null ? '' : formatMethodA(yy)
  const methodB = yy === null ? '' : formatMethodB(yy)

  return (
    <div className="trainer">
      <ScoreBar stats={quiz.scoreStats} elapsedMs={quiz.elapsedMs} onReset={quiz.reset}>
        <button
          type="button"
          className="info-button"
          aria-label="How to calculate the year offset"
          aria-expanded={infoOpen}
          aria-controls="year-offset-info"
          onClick={(e) => {
            blurOnPointer(e)
            setInfoOpen((open) => !open)
          }}
        >
          i
        </button>
      </ScoreBar>

      {infoOpen && <HowTo />}

      <button type="button" className={`card ${phase}`} onClick={quiz.advance} aria-live="polite">
        {quiz.flash > 0 && <span key={quiz.flash} className="flash" />}
        {yy === null ? (
          <span className="prompt small">Ready?</span>
        ) : phase === 'wrong' ? (
          <>
            <span className="prompt small">{twoDigits(yy)}</span>
            <span className="answer">{yearOffset(yy)}</span>
            {settings.showWorking && (
              <span className="working">
                <span>
                  <b>A</b> {methodA}
                </span>
                <span>
                  <b>B</b> {methodB}
                </span>
              </span>
            )}
          </>
        ) : (
          <span className="prompt">{twoDigits(yy)}</span>
        )}
        <span className="hint">{hint}</span>
      </button>

      <Keypad disabled={phase !== 'asking'} onDigit={quiz.submit} />

      <fieldset className="settings">
        <legend>Settings</legend>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.showWorking}
            onClick={blurOnPointer}
            onChange={(e) => setSettings({ showWorking: e.target.checked })}
          />
          Show the working with the correction
        </label>
      </fieldset>
    </div>
  )
}

export const yearOffsetModule: TrainingModule = {
  id: 'year-offset',
  title: 'Year offset',
  description: 'Given the last two digits of a year, find the offset from 0 to 6.',
  Component: YearOffset,
}
