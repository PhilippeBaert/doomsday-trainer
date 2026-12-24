import type { TrainingModule } from './types'
import { centuryAnchors } from './century-anchors'
import { fullDate } from './full-date'
import { leapYears } from './leap-years'
import { monthDoomsdays } from './month-doomsdays'
import { weekdayNumbers } from './weekday-numbers'
import { yearOffsetModule } from './year-offset'

/** Training modules in the order they are shown. To add one, append it here. */
export const modules: TrainingModule[] = [weekdayNumbers, centuryAnchors, yearOffsetModule, monthDoomsdays, leapYears, fullDate]
