<template>
  <div class="qr-viewer" :class="[size, { 'has-value': !!qrString }]">
    <div v-if="!qrString" class="empty-state">
      <v-icon name="qr_code_2" large />
      <div class="empty-text">
        <p class="empty-title">{{ t('interfaces.qr-viewer.empty_title') }}</p>
        <p class="empty-subtitle">{{ t('interfaces.qr-viewer.empty_subtitle') }}</p>
      </div>
    </div>

    <div v-else class="qr-card">
      <div v-if="resolvedTitle" class="card-header">
        <h4 class="title-text">{{ resolvedTitle }}</h4>
      </div>

      <div class="qr-display" :style="{ backgroundColor: background || '#ffffff' }">
        <div class="qr-svg-wrapper" :style="qrSizeStyle" v-html="qrSvg" />
      </div>

      <div class="card-body">
        <p v-if="resolvedSubtitle" class="subtitle-text">{{ resolvedSubtitle }}</p>
        <div class="payload-preview" v-tooltip="qrString">
          <v-icon name="link" x-small />
          <span class="payload-text">{{ qrString }}</span>
        </div>
      </div>

      <div class="card-actions">
        <v-button
          v-if="show_print"
          v-tooltip="t('interfaces.qr-viewer.print_tooltip')"
          small
          secondary
          class="action-btn"
          @click="printQR"
        >
          <v-icon name="print" left small />
          {{ t('interfaces.qr-viewer.print') }}
        </v-button>

        <v-button
          v-if="show_download"
          v-tooltip="t('interfaces.qr-viewer.download_tooltip')"
          small
          secondary
          class="action-btn"
          @click="downloadPNG"
        >
          <v-icon name="download" left small />
          {{ t('interfaces.qr-viewer.download') }}
        </v-button>

        <v-button
          v-if="show_copy"
          v-tooltip="t('interfaces.qr-viewer.copy_tooltip')"
          small
          secondary
          icon
          class="icon-btn"
          @click="copyPayload"
        >
          <v-icon name="content_copy" small />
        </v-button>

        <v-button
          v-tooltip="t('interfaces.qr-viewer.zoom_tooltip')"
          small
          secondary
          icon
          class="icon-btn"
          @click="zoomDialog = true"
        >
          <v-icon name="fullscreen" small />
        </v-button>
      </div>
    </div>

    <!-- Fullscreen Zoom Dialog -->
    <v-dialog v-model="zoomDialog" :title="resolvedTitle || t('interfaces.qr-viewer.qr-viewer')">
      <div class="zoom-dialog-content">
        <div class="zoom-qr-display" :style="{ backgroundColor: background || '#ffffff' }">
          <div class="zoom-svg-wrapper" v-html="qrSvgLarge" />
        </div>
        <div class="zoom-details">
          <h3 v-if="resolvedTitle">{{ resolvedTitle }}</h3>
          <p v-if="resolvedSubtitle" class="zoom-subtitle">{{ resolvedSubtitle }}</p>
          <code class="zoom-code">{{ qrString }}</code>
        </div>
      </div>

      <template #actions>
        <v-button secondary @click="zoomDialog = false">{{ t('close') }}</v-button>
        <v-button v-if="show_download" secondary @click="downloadPNG">
          <v-icon name="download" left small />
          {{ t('interfaces.qr-viewer.download_png') }}
        </v-button>
        <v-button v-if="show_download" secondary @click="downloadSVG">
          <v-icon name="code" left small />
          {{ t('interfaces.qr-viewer.download_svg') }}
        </v-button>
        <v-button v-if="show_print" @click="printQR">
          <v-icon name="print" left small />
          {{ t('interfaces.qr-viewer.print') }}
        </v-button>
      </template>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onMounted, ref, watch } from 'vue';
import { render } from 'micromustache';
import qrcode from 'qrcode';
import { useI18n } from 'vue-i18n';
import { notify } from '@/utils/notify';

interface Props {
  value?: string | null;
  template?: string | null;
  title?: string | null;
  subtitle?: string | null;
  size?: 'small' | 'medium' | 'large';
  color?: string;
  background?: string;
  error_correction?: 'L' | 'M' | 'Q' | 'H';
  show_print?: boolean;
  show_download?: boolean;
  show_copy?: boolean;
  collection?: string;
  primaryKey?: string | number;
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  value: null,
  template: null,
  title: null,
  subtitle: null,
  size: 'medium',
  color: '#000000',
  background: '#ffffff',
  error_correction: 'M',
  show_print: true,
  show_download: true,
  show_copy: true,
  collection: '',
  primaryKey: '',
  disabled: false,
});

const { t } = useI18n();
const values = inject('values', ref<Record<string, any>>({}));

const qrSvg = ref<string>('');
const qrSvgLarge = ref<string>('');
const qrPngUrl = ref<string>('');
const zoomDialog = ref(false);

const qrString = computed<string>(() => {
  if (props.template && props.template.trim().length > 0) {
    try {
      return render(props.template, values.value || {});
    } catch {
      return props.template;
    }
  }

  return props.value ? String(props.value) : '';
});

const resolvedTitle = computed<string>(() => {
  if (!props.title) return '';
  try {
    return render(props.title, values.value || {});
  } catch {
    return props.title;
  }
});

const resolvedSubtitle = computed<string>(() => {
  if (!props.subtitle) return '';
  try {
    return render(props.subtitle, values.value || {});
  } catch {
    return props.subtitle;
  }
});

const qrSizeStyle = computed(() => {
  const sizes: Record<string, string> = {
    small: '120px',
    medium: '180px',
    large: '240px',
  };

  const sizeVal = sizes[props.size] || '180px';
  return {
    width: sizeVal,
    height: sizeVal,
  };
});

async function generateQRCode() {
  if (!qrString.value) {
    qrSvg.value = '';
    qrSvgLarge.value = '';
    qrPngUrl.value = '';
    return;
  }

  const options = {
    type: 'svg' as const,
    errorCorrectionLevel: props.error_correction || 'M',
    margin: 1,
    color: {
      dark: props.color || '#000000',
      light: props.background || '#ffffff',
    },
  };

  try {
    qrSvg.value = await qrcode.toString(qrString.value, { ...options, width: 220 });
    qrSvgLarge.value = await qrcode.toString(qrString.value, { ...options, width: 340 });
    qrPngUrl.value = await qrcode.toDataURL(qrString.value, {
      errorCorrectionLevel: props.error_correction || 'M',
      margin: 2,
      width: 600,
      color: {
        dark: props.color || '#000000',
        light: props.background || '#ffffff',
      },
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to generate QR code:', error);
  }
}

watch([qrString, () => props.color, () => props.background, () => props.error_correction], generateQRCode, {
  immediate: true,
});

onMounted(() => {
  generateQRCode();
});

async function copyPayload() {
  if (!qrString.value) return;

  try {
    await navigator.clipboard.writeText(qrString.value);
    notify({
      title: t('interfaces.qr-viewer.copied_to_clipboard'),
      type: 'info',
    });
  } catch {
    notify({
      title: t('interfaces.qr-viewer.copy_failed'),
      type: 'error',
    });
  }
}

function downloadPNG() {
  if (!qrPngUrl.value) return;

  const link = document.createElement('a');
  const filename = `${props.collection || 'qr'}-${props.primaryKey || 'code'}.png`;
  link.download = filename;
  link.href = qrPngUrl.value;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  notify({
    title: t('interfaces.qr-viewer.downloaded'),
    type: 'info',
  });
}

function downloadSVG() {
  if (!qrSvg.value) return;

  const blob = new Blob([qrSvg.value], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const filename = `${props.collection || 'qr'}-${props.primaryKey || 'code'}.svg`;
  link.download = filename;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  notify({
    title: t('interfaces.qr-viewer.downloaded'),
    type: 'info',
  });
}

function printQR() {
  if (!qrPngUrl.value && !qrSvg.value) return;

  const printIframe = document.createElement('iframe');
  printIframe.style.position = 'fixed';
  printIframe.style.right = '0';
  printIframe.style.bottom = '0';
  printIframe.style.width = '0';
  printIframe.style.height = '0';
  printIframe.style.border = '0';

  document.body.appendChild(printIframe);

  const frameDoc = printIframe.contentWindow?.document;
  if (!frameDoc) return;

  const titleHtml = resolvedTitle.value ? `<h1 class="print-title">${escapeHtml(resolvedTitle.value)}</h1>` : '';
  const subtitleHtml = resolvedSubtitle.value
    ? `<p class="print-subtitle">${escapeHtml(resolvedSubtitle.value)}</p>`
    : '';
  const payloadHtml = `<div class="print-payload">${escapeHtml(qrString.value)}</div>`;
  const collectionMeta = props.collection
    ? `<div class="print-meta">${escapeHtml(props.collection)} #${escapeHtml(String(props.primaryKey || ''))}</div>`
    : '';

  frameDoc.open();
  frameDoc.write(`
		<!DOCTYPE html>
		<html>
		<head>
			<title>QR Code Print - ${escapeHtml(resolvedTitle.value || 'storySCAN')}</title>
			<style>
				@page {
					size: auto;
					margin: 10mm;
				}
				* {
					box-sizing: border-box;
					margin: 0;
					padding: 0;
					font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
				}
				body {
					display: flex;
					align-items: center;
					justify-content: center;
					min-height: 100vh;
					background: #ffffff;
					color: #16151a;
					padding: 20px;
				}
				.print-card {
					display: flex;
					flex-direction: column;
					align-items: center;
					text-align: center;
					border: 2px dashed #333333;
					border-radius: 12px;
					padding: 24px;
					max-width: 320px;
					width: 100%;
					page-break-inside: avoid;
				}
				.print-title {
					font-size: 18px;
					font-weight: 700;
					margin-bottom: 8px;
					line-height: 1.2;
					color: #000000;
				}
				.print-subtitle {
					font-size: 12px;
					color: #555555;
					margin-bottom: 14px;
				}
				.print-qr-image {
					width: 200px;
					height: 200px;
					margin: 8px 0 14px;
				}
				.print-payload {
					font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
					font-size: 10px;
					color: #444444;
					word-break: break-all;
					background: #f4f4f5;
					padding: 6px 10px;
					border-radius: 6px;
					width: 100%;
					margin-bottom: 10px;
				}
				.print-meta {
					font-size: 9px;
					color: #888888;
					text-transform: uppercase;
					letter-spacing: 0.5px;
				}
			</style>
		</head>
		<body>
			<div class="print-card">
				${titleHtml}
				${subtitleHtml}
				<img class="print-qr-image" src="${qrPngUrl.value}" alt="QR Code" />
				${payloadHtml}
				${collectionMeta}
			</div>
		</body>
		</html>
	`);
  frameDoc.close();

  const img = frameDoc.querySelector('img');
  if (img) {
    img.onload = () => {
      setTimeout(() => {
        printIframe.contentWindow?.focus();
        printIframe.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(printIframe);
        }, 1000);
      }, 250);
    };
  }
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };

  return text.replace(/[&<>"']/g, (m) => map[m]);
}
</script>

<style lang="scss" scoped>
.qr-viewer {
  width: 100%;

  .empty-state {
    display: flex;
    align-items: center;
    padding: 20px;
    background-color: var(--background-subdued);
    border: 2px dashed var(--border-normal);
    border-radius: var(--border-radius);
    color: var(--foreground-subdued);

    .v-icon {
      margin-right: 16px;
      color: var(--foreground-subdued);
    }

    .empty-title {
      font-weight: 600;
      font-size: 14px;
      color: var(--foreground-normal);
    }

    .empty-subtitle {
      font-size: 12px;
      color: var(--foreground-subdued);
      margin-top: 2px;
    }
  }

  .qr-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16px;
    background: var(--background-page);
    border: var(--border-width) solid var(--border-normal);
    border-radius: var(--border-radius);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    max-width: fit-content;
    min-width: 220px;

    .card-header {
      margin-bottom: 12px;
      text-align: center;

      .title-text {
        font-size: 15px;
        font-weight: 600;
        color: var(--foreground-normal);
      }
    }

    .qr-display {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px;
      border-radius: 8px;
      border: 1px solid var(--border-normal);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

      .qr-svg-wrapper {
        display: flex;
        align-items: center;
        justify-content: center;

        :deep(svg) {
          width: 100%;
          height: 100%;
          display: block;
        }
      }
    }

    .card-body {
      width: 100%;
      margin-top: 12px;
      text-align: center;

      .subtitle-text {
        font-size: 12px;
        color: var(--foreground-subdued);
        margin-bottom: 6px;
      }

      .payload-preview {
        display: inline-flex;
        align-items: center;
        max-width: 220px;
        padding: 3px 8px;
        background-color: var(--background-subdued);
        border-radius: 4px;
        font-family: var(--family-monospace);
        font-size: 11px;
        color: var(--foreground-subdued);

        .v-icon {
          margin-right: 4px;
          flex-shrink: 0;
        }

        .payload-text {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }

    .card-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 14px;
      flex-wrap: wrap;
      justify-content: center;

      .action-btn {
        font-size: 12px;
        font-weight: 500;
      }

      .icon-btn {
        color: var(--foreground-subdued);

        &:hover {
          color: var(--foreground-normal);
        }
      }
    }
  }

  &.small .qr-card {
    padding: 12px;
    min-width: 160px;
  }

  &.large .qr-card {
    padding: 20px;
    min-width: 280px;

    .card-body .payload-preview {
      max-width: 280px;
    }
  }
}

.zoom-dialog-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 10px;

  .zoom-qr-display {
    padding: 16px;
    border-radius: 12px;
    border: 1px solid var(--border-normal);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);

    .zoom-svg-wrapper {
      width: 280px;
      height: 280px;

      :deep(svg) {
        width: 100%;
        height: 100%;
        display: block;
      }
    }
  }

  .zoom-details {
    margin-top: 20px;
    text-align: center;
    width: 100%;

    h3 {
      font-size: 18px;
      font-weight: 600;
      color: var(--foreground-normal);
    }

    .zoom-subtitle {
      font-size: 13px;
      color: var(--foreground-subdued);
      margin-top: 4px;
    }

    .zoom-code {
      display: block;
      margin-top: 12px;
      padding: 8px 12px;
      background: var(--background-subdued);
      border-radius: 6px;
      font-family: var(--family-monospace);
      font-size: 12px;
      color: var(--foreground-normal);
      word-break: break-all;
      max-width: 400px;
      margin-left: auto;
      margin-right: auto;
    }
  }
}
</style>
