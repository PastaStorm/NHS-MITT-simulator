import { type FunctionComponent } from 'preact'
import Card, { CardHeader } from './Card'
import { patientById, useAppDispatch, useAppSelector } from '../store'
import { Feedback, MITT } from '../algorithm'
import { toggleFeedback } from '../store/ui'
import Icon from './Icon'
import { useTranslation } from 'react-i18next'
import { codeToLabel } from '../utils'

const FeedbackCard: FunctionComponent = () => {
  const currentPatientId = useAppSelector((state) => state.ui.currentPatient)
  const patient = useAppSelector((state) => patientById(state, currentPatientId ?? 0))
  const revealFeedback = useAppSelector((state) => state.ui.revealFeedback)
  const dispatch = useAppDispatch()
  const { t } = useTranslation()

  const onToggleFeedback = (): void => {
    dispatch(toggleFeedback())
  }

  const feedbackToString = (fb: Feedback): string => {
    switch (fb) {
      case Feedback.CODE_NOT_ASSIGNED: return t('Incorrect: You did not assign a priority to this casualty.')
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      case Feedback.CODE_CORRECT: return t('Correct MITT Priority: {{c}}', { c: t(codeToLabel(patient!.code)) })
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      case Feedback.CODE_INCORRECT: return t('Incorrect: MITT indicates {{c}}; you assigned {{a}}.', { c: t(codeToLabel(patient!.code)), a: t(codeToLabel(patient!.assignedCode!)) })
      case Feedback.CATASTROPHIC_BLEEDING_P1: return t('Catastrophic bleeding: classify as P1 (Red).')
      case Feedback.WALKING_P3: return t('Can walk: classify as P3 (Green).')
      case Feedback.WALKING_P3_NOTE: return t('P3 casualties should be directed towards a place of safety.')
      case Feedback.DEAD_NOT_BREATHING: return t('Not breathing: classify as Dead.')
      case Feedback.DEAD_RECOVERY_NOTE: return t('Consider placing in the recovery position if airway management is appropriate.')
      case Feedback.NO_VOICE_P1: return t('Does not respond to voice: classify as P1 (Red).')
      case Feedback.AGE_UNDER_TWO_P1: return t('Age 2 or under: classify as P1 (Red).')
      case Feedback.BREATHING_RATE_P1: return t('Abnormal respiratory rate (<12 or >23 breaths/min): classify as P1 (Red).')
      case Feedback.HEART_RATE_P1: return t('Heart rate ≥100 bpm: classify as P1 (Red).')
      case Feedback.OTHERWISE_P2: return t('No P1 or P3 criteria apply: classify as P2 (Yellow).')
      case Feedback.BLEEDING_ACTION_MISSING: return t('Incorrect: You failed to complete the required action for catastrophic bleeding (apply pressure / tourniquet / packing).')
      case Feedback.BLEEDING_ACTION_CORRECT: return t('Correct: You applied haemorrhage control for catastrophic bleeding.')
      case Feedback.BLEEDING_ACTION_INCORRECT: return t('Incorrect: You applied haemorrhage control when there was no catastrophic bleeding.')
      case Feedback.RECOVERY_ACTION_MISSING: return t('Incorrect: You failed to place the unresponsive breathing casualty in the recovery position.')
      case Feedback.RECOVERY_ACTION_CORRECT: return t('Correct: You placed the casualty in the recovery position.')
      case Feedback.RECOVERY_ACTION_INCORRECT: return t('Incorrect: You attempted to place a responsive casualty in the recovery position.')
      case Feedback.OVERTRIAGED_CATASTROPHIC_BLEEDING: return t('Incorrect: You overtriaged; catastrophic bleeding is triaged as P1 immediately.')
      case Feedback.OVERTRIAGED_WALKING: return t('Incorrect: You overtriaged; a walking casualty without catastrophic bleeding is triaged as P3 immediately.')
      case Feedback.OVERTRIAGED_DEAD: return t('Incorrect: You overtriaged; a non-breathing casualty is classified as Dead immediately.')
      case Feedback.OVERTRIAGED_NO_VOICE: return t('Incorrect: You overtriaged; a casualty who does not respond to voice is triaged as P1 without checking vital signs.')
      case Feedback.OVERTRIAGED_AGE_UNDER_TWO: return t('Incorrect: You overtriaged; children aged 2 or under are triaged as P1 without checking vital signs.')
      case Feedback.OVERTRIAGED_BREATHING_RATE: return t('Incorrect: You overtriaged; an abnormal respiratory rate already classifies the casualty as P1 without checking heart rate.')
      case Feedback.MISSING_CHECK_BLEEDING: return t('Incorrect: You failed to check for catastrophic bleeding first.')
      case Feedback.MISSING_CHECK_WALKING: return t('Incorrect: You failed to check whether the casualty can walk.')
      case Feedback.MISSING_CHECK_BREATHING: return t('Incorrect: You failed to check whether the casualty is breathing.')
      case Feedback.MISSING_CHECK_VOICE: return t('Incorrect: You failed to check whether the casualty responds to voice.')
      case Feedback.MISSING_CHECK_BREATHING_RATE: return t('Incorrect: You failed to check the respiratory rate.')
      case Feedback.MISSING_CHECK_HEART_RATE: return t('Incorrect: You failed to check the heart rate.')
    }
  }

  if (currentPatientId === undefined) return <></>
  if (patient === undefined) return <></>

  const noPrioritySelected = patient.assignedCode === undefined

  const feedback = MITT.getFeedback(patient)
  const [firstFeedback] = feedback
  const reasonIndex = feedback.findIndex(fb => [
    Feedback.CATASTROPHIC_BLEEDING_P1,
    Feedback.WALKING_P3,
    Feedback.DEAD_NOT_BREATHING,
    Feedback.NO_VOICE_P1,
    Feedback.AGE_UNDER_TWO_P1,
    Feedback.BREATHING_RATE_P1,
    Feedback.HEART_RATE_P1,
    Feedback.OTHERWISE_P2
  ].includes(fb))

  const lines: string[] = []
  if (noPrioritySelected) {
    lines.push(t('You must select a priority to review the feedback.'))
  } else if (feedback.length > 0) {
    if (reasonIndex > 0) {
      lines.push(`${feedbackToString(firstFeedback)}: ${feedbackToString(feedback[reasonIndex])}`)
      feedback.forEach((fb, idx) => {
        if (idx !== 0 && idx !== reasonIndex) {
          lines.push(feedbackToString(fb))
        }
      })
    } else {
      feedback.forEach(fb => lines.push(feedbackToString(fb)))
    }
  }

  return (
    <Card className="mt-3">
      <CardHeader title={t('Feedback')}>
        <button
          className="cursor-pointer"
          title={revealFeedback ? t('Hide feedback on casualty') : t('Show feedback on casualty')}
          aria-label={revealFeedback ? t('Hide feedback on casualty') : t('Show feedback on casualty')}
          onClick={onToggleFeedback}
        >
          <Icon
            n={revealFeedback ? 'visibility_off' : 'visibility'}
            className="text-4xl leading-4 align-middle"
          />
        </button>
      </CardHeader>
      {revealFeedback &&
        <div className="p-2">
          <ol className="list-name text-lg">
            {lines.map((line, i) => <li key={i}>{line}</li>)}
          </ol>
        </div>
      }
    </Card>
  )
}

export default FeedbackCard
