<script setup>
import { useId } from 'vue'
import backgroundImage from '../assets/header-low-poly.svg'

defineProps({
  compact: Boolean,
  title: {
    type: String,
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
  icon: {
    type: String,
    required: true,
  },
  leftmost: {
    type: String,
    default: 'text',
    validator: (value) => ['text', 'icon'].includes(value),
  },
})

const titleId = useId()
</script>

<template>
  <section
    class="title-text-icon"
    :aria-labelledby="titleId"
    :class="{ 'title-text-icon--compact': compact }"
    :style="compact ? undefined : { backgroundImage: `url(${backgroundImage})` }"
  >
    <div class="title-text-icon__inner">
      <h2 :id="titleId" class="title-text-icon__title">
        {{ title }}
      </h2>

      <div
        class="title-text-icon__content"
        :class="`title-text-icon__content--${leftmost}-first`"
      >
        <p class="title-text-icon__text">
          {{ text }}
        </p>

        <img
          class="title-text-icon__icon"
          :src="icon"
          alt=""
          aria-hidden="true"
        />
      </div>
    </div>

    <hr v-if="!compact" class="title-text-icon__hr" />
  </section>

</template>

<style scoped>
.title-text-icon--compact {
  padding: 0;
  background: transparent;
}
.title-text-icon--compact .title-text-icon__inner {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 14px 18px;
}
.title-text-icon--compact .title-text-icon__content { display: contents; }
.title-text-icon--compact .title-text-icon__icon {
  grid-area: 1 / 1;
  width: 52px;
  margin: 0;
}
.title-text-icon--compact .title-text-icon__title {
  grid-area: 1 / 2;
  text-align: left;
  font-size: clamp(24px, 2.4vw, 32px);
}
.title-text-icon--compact .title-text-icon__text {
  grid-area: 2 / 1 / 3 / -1;
  text-align: left;
  color: #405c4f;
  font-size: 17px;
  line-height: 1.65;
}
</style>
