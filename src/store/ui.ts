import { type PayloadAction, createSlice } from '@reduxjs/toolkit'
import i18n, { type Locale } from '../i18n'
import { clearPatients } from './patients'
import { INFO_MODAL_ID } from '../components/modals/InfoModal'

interface UIState {
  currentPatient?: number
  currentModal?: string
  revealFeedback: boolean
  locale: Locale
}

const initialState: UIState = {
  currentModal: INFO_MODAL_ID,
  revealFeedback: false,
  locale: 'en'
}

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setCurrentPatient: (state, { payload: id }: PayloadAction<number | undefined>) => {
      state.currentPatient = id
      state.revealFeedback = false
    },
    openModal: (state, { payload: id }: PayloadAction<string>) => {
      state.currentModal = id
    },
    closeModal: (state) => {
      state.currentModal = undefined
    },
    toggleFeedback: (state) => {
      state.revealFeedback = !state.revealFeedback
    },
    setLocale: (state, { payload: locale }: PayloadAction<Locale>) => {
      console.log(locale)
      state.locale = locale
      void i18n.changeLanguage(locale)
    }
  },
  extraReducers: (builder) => {
    builder.addCase(clearPatients, (state) => {
      state.revealFeedback = false
    })
  }
})

export const { setCurrentPatient, openModal, closeModal, toggleFeedback, setLocale } = uiSlice.actions

export default uiSlice.reducer
