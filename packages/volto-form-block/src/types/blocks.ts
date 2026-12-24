import type { ComponentType } from 'react';
import type { BlockConfigBase } from '@plone/types';

interface FactoryOption {
  value: string;
  label: string;
}

export interface SchemaFormConfig extends BlockConfigBase {
  captchaProvidersVocabulary: string;
  mailTemplatesVocabulary: string;
  disableEnter: boolean;
  innerWidgets?: Record<string, ComponentType<any>>;
  widgets: Record<string, any> | null;
  component: ComponentType<any> | null;
  buttonComponent: ComponentType<any> | null;
  filterFactory: string[];
  additionalFactory: FactoryOption[];
  filterFactorySend: string[];
  defaultSender: string;
  defaultSenderName: string;
  security?: {
    addPermission: string[];
    view: string[];
  };
}
