import LanguageSwitcher from '../../i18n/LanguageSwitcher'
import { t, localize } from '../../i18n/runtime.js'
import { useEffect, useRef } from 'react'
import Icon from '../../components/Icon'
import { trapIntroDialogTab } from './dialogFocus'
import { INTRO_STEP_COUNT } from './introModel'

// Four steps follow the order a visitor actually plays: arrive, draw, fill gaps, redeem.
const steps = ['arrive', 'draw', 'quiz', 'redeem']

function ArriveGraphic() {
  return <div className="guide-graphic" aria-hidden="true"><span className="guide-graphic-label">{t('onboarding.arrive.label')}</span>
    <div className="guide-flow"><div className="guide-flow-card"><Icon name="pin" size={28}/><strong>{t('onboarding.arrive.scan')}</strong></div><Icon name="arrow" size={22}/><div className="guide-flow-card is-gold"><Icon name="puzzle" size={28}/><strong>{t('onboarding.arrive.piece')}</strong></div></div>
    <div className="guide-puzzle guide-puzzle-row"><span>{t('onboardingDialog.span.text')}</span><div>{Array.from({ length: 10 }, (_, index) => <i key={index} className={index === 0 ? 'is-filled' : ''}/>)}</div></div>
  </div>
}
function DrawGraphic() {
  return <div className="guide-graphic" aria-hidden="true"><span className="guide-graphic-label">{t('onboarding.draw.label')}</span>
    <div className="guide-draw-cards">{[0, 1, 2].map(index => <span key={index} className={`guide-draw-card${index === 1 ? ' is-picked' : ''}`}><Icon name={index === 1 ? 'gift' : 'train'} size={22}/></span>)}</div>
    <div className="guide-draw-prizes"><span><Icon name="puzzle" size={16}/>{t('onboarding.draw.piece')}</span><span><Icon name="gift" size={16}/>{t('onboarding.draw.gift')}</span></div>
  </div>
}
function QuizGraphic() {
  return <div className="guide-graphic" aria-hidden="true"><span className="guide-graphic-label">{t('onboarding.quiz.label')}</span>
    <div className="guide-flow"><div className="guide-quiz-checks">{[1, 2, 3].map(n => <span key={n}><Icon name="check" size={18}/>{localize(n)}</span>)}</div><Icon name="arrow" size={22}/><div className="guide-flow-card is-gold"><Icon name="puzzle" size={28}/><strong>{t('onboarding.quiz.piece')}</strong></div></div>
  </div>
}
function LoopGraphic() {
  const nodes = [['pin', 'onboarding.loop.arrive'], ['puzzle', 'onboarding.loop.piece'], ['gift', 'onboarding.loop.draw'], ['check', 'onboarding.loop.full'], ['train', 'onboarding.loop.redeem']]
  return <div className="guide-graphic" aria-hidden="true"><span className="guide-graphic-label">{t('onboarding.loop.label')}</span>
    <ol className="guide-loop">{nodes.map(([icon, key], index) => <li key={key} className={index === nodes.length - 1 ? 'is-goal' : ''}><Icon name={icon} size={20}/><small>{t(key)}</small></li>)}</ol>
    <p>{t('onboardingDialog.p.text.3')}</p>
  </div>
}
const graphics = { arrive: ArriveGraphic, draw: DrawGraphic, quiz: QuizGraphic, redeem: LoopGraphic }

export default function OnboardingDialog({ step, onAction, sessionOnly }) {
  const dialogRef = useRef(null)
  const headingRef = useRef(null)
  const id = steps[step] || steps[0]
  const Graphic = graphics[id]
  const last = step === INTRO_STEP_COUNT - 1
  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); dialogRef.current?.scrollTo({ top: 0 }) }, [step])

  return <dialog ref={dialogRef} className="intro-guide" aria-labelledby="intro-guide-title" aria-describedby="intro-guide-description" onCancel={event => { event.preventDefault(); onAction('skip') }} onKeyDown={trapIntroDialogTab}>
    <header className="guide-topbar"><LanguageSwitcher/><div><span>{t('onboardingDialog.span.text.2')}</span><p aria-live="polite" aria-atomic="true">{localize(step + 1)} / {localize(INTRO_STEP_COUNT)}</p></div><button type="button" onClick={() => onAction('skip')} aria-label={t('onboardingDialog.button.aria.label')}>{t('exploreNavigation.button.text')}</button></header>
    <div className="guide-steps" aria-hidden="true">{steps.map((s, index) => <i key={s} className={index <= step ? 'is-done' : ''}/>)}</div>
    <Graphic/>
    <div className="guide-copy"><h2 ref={headingRef} tabIndex={-1} id="intro-guide-title">{t(`onboarding.${id}.title`)}</h2><p id="intro-guide-description">{t(`onboarding.${id}.description`)}</p><small>{t(`onboarding.${id}.note`)}</small></div>
    {sessionOnly && <p className="intro-storage-notice" role="status">{t('onboardingDialog.intro.storage.notice.text')}</p>}
    <footer className="guide-actions">{step > 0 && <button className="guide-previous" type="button" onClick={() => onAction('previous')}>{t('onboardingDialog.guide.previous.text')}</button>}<button className="guide-next" type="button" onClick={() => onAction(last ? 'finish' : 'next')}>{t(last ? 'onboarding.start' : 'onboardingDialog.copy.2')}</button></footer>
  </dialog>
}
