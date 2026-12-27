import missionIcon from '../assets/mission.svg'
import visionIcon from '../assets/vision.svg'
import whosIcon from '../assets/whos.svg'
import whatsIcon from '../assets/whats.svg'

import { computed } from 'vue'
import { useLanguage } from '../i18n/index.js'

export function usePrinciples() {
  const { t } = useLanguage()
  return computed(() => ({
    who: { ...t.value.who, icon: whosIcon },
    what: { ...t.value.what, icon: whatsIcon },
    mission: { ...t.value.mission, icon: missionIcon },
    vision: { ...t.value.vision, icon: visionIcon },
  }))
}
