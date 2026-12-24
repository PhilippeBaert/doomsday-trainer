import type { TrainingModule } from './types'
import { centuryAnchors } from './modules/century-anchors'
import { fullDate } from './modules/full-date'
import { leapYears } from './modules/leap-years'
import { monthDoomsdays } from './modules/month-doomsdays'
import { weekdayNumbers } from './modules/weekday-numbers'
import { yearOffsetModule } from './modules/year-offset'

/** Training modules in the order they are shown. To add one, append it here. */
export const modules: TrainingModule[] = [
  weekdayNumbers,
  centuryAnchors,
  yearOffsetModule,
  monthDoomsdays,
  leapYears,
  fullDate,
]
