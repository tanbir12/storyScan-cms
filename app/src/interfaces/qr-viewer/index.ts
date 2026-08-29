import { defineInterface } from '@wbce-d9/utils';
import InterfaceQrViewer from './qr-viewer.vue';
import PreviewSVG from './preview.svg?raw';

export default defineInterface({
  id: 'qr-viewer',
  name: '$t:interfaces.qr-viewer.qr-viewer',
  description: '$t:interfaces.qr-viewer.description',
  icon: 'qr_code_2',
  component: InterfaceQrViewer,
  types: ['string', 'text', 'alias'],
  localTypes: ['standard', 'presentation'],
  group: 'presentation',
  options: ({ collection }) => [
    {
      field: 'template',
      name: '$t:interfaces.qr-viewer.template',
      type: 'string',
      meta: {
        width: 'full',
        interface: 'system-display-template',
        note: '$t:interfaces.qr-viewer.template_note',
        options: {
          collectionName: collection,
          font: 'monospace',
          placeholder: '{{ id }} or https://storyscan.app/exhibit/{{ slug }}',
        },
      },
    },
    {
      field: 'title',
      name: '$t:interfaces.qr-viewer.title',
      type: 'string',
      meta: {
        width: 'half',
        interface: 'system-display-template',
        options: {
          collectionName: collection,
          placeholder: '{{ title }} or Exhibit Label',
        },
      },
    },
    {
      field: 'subtitle',
      name: '$t:interfaces.qr-viewer.subtitle',
      type: 'string',
      meta: {
        width: 'half',
        interface: 'system-display-template',
        options: {
          collectionName: collection,
          placeholder: 'Scan with camera or storySCAN app',
        },
      },
    },
    {
      field: 'size',
      name: '$t:interfaces.qr-viewer.size',
      type: 'string',
      meta: {
        width: 'half',
        interface: 'select-dropdown',
        default_value: 'medium',
        options: {
          choices: [
            { text: '$t:interfaces.qr-viewer.small', value: 'small' },
            { text: '$t:interfaces.qr-viewer.medium', value: 'medium' },
            { text: '$t:interfaces.qr-viewer.large', value: 'large' },
          ],
        },
      },
      schema: {
        default_value: 'medium',
      },
    },
    {
      field: 'error_correction',
      name: '$t:interfaces.qr-viewer.error_correction',
      type: 'string',
      meta: {
        width: 'half',
        interface: 'select-dropdown',
        default_value: 'M',
        options: {
          choices: [
            { text: 'Low (~7%)', value: 'L' },
            { text: 'Medium (~15%)', value: 'M' },
            { text: 'Quartile (~25%)', value: 'Q' },
            { text: 'High (~30%)', value: 'H' },
          ],
        },
      },
      schema: {
        default_value: 'M',
      },
    },
    {
      field: 'color',
      name: '$t:interfaces.qr-viewer.color',
      type: 'string',
      meta: {
        width: 'half',
        interface: 'select-color',
        default_value: '#000000',
      },
      schema: {
        default_value: '#000000',
      },
    },
    {
      field: 'background',
      name: '$t:interfaces.qr-viewer.background',
      type: 'string',
      meta: {
        width: 'half',
        interface: 'select-color',
        default_value: '#ffffff',
      },
      schema: {
        default_value: '#ffffff',
      },
    },
    {
      field: 'show_print',
      name: '$t:interfaces.qr-viewer.show_print',
      type: 'boolean',
      meta: {
        width: 'half',
        interface: 'boolean',
        default_value: true,
      },
      schema: {
        default_value: true,
      },
    },
    {
      field: 'show_download',
      name: '$t:interfaces.qr-viewer.show_download',
      type: 'boolean',
      meta: {
        width: 'half',
        interface: 'boolean',
        default_value: true,
      },
      schema: {
        default_value: true,
      },
    },
    {
      field: 'show_copy',
      name: '$t:interfaces.qr-viewer.show_copy',
      type: 'boolean',
      meta: {
        width: 'half',
        interface: 'boolean',
        default_value: true,
      },
      schema: {
        default_value: true,
      },
    },
  ],
  preview: PreviewSVG,
});
