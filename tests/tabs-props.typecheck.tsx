import * as React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent, type TabsProps, type TabsListProps, type TabsTriggerProps, type TabsContentProps } from '@/components/ui/tabs';

const root: TabsProps = { value: 'one', onValueChange: value => value.toUpperCase(), dir: 'rtl', orientation: 'vertical', activationMode: 'manual' };
const list: TabsListProps = { loop: false, 'aria-label': 'Views' };
const trigger: TabsTriggerProps = { value: 'one', disabled: false, type: 'button', onFocus: event => event.currentTarget.focus() };
const content: TabsContentProps = { value: 'one', forceMount: true, tabIndex: -1 };
export const contract = <Tabs {...root} ref={React.createRef<HTMLDivElement>()}><TabsList {...list} ref={React.createRef<HTMLDivElement>()}><TabsTrigger {...trigger} ref={React.createRef<HTMLButtonElement>()}>One</TabsTrigger></TabsList><TabsContent {...content} ref={React.createRef<HTMLDivElement>()}>Panel</TabsContent></Tabs>;
// @ts-expect-error Trigger value is required.
export const missingTrigger = <TabsTrigger />;
// @ts-expect-error Content value is required.
export const missingContent = <TabsContent />;
// @ts-expect-error There is no root-wide disabled API.
export const rootDisabled = <Tabs disabled />;
// @ts-expect-error Selection values are strings, not arrays.
export const invalidValue = <Tabs value={['one']} />;
