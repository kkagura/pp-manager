import type { Component } from "vue";
import "vue-router";

declare module "vue-router" {
  interface RouteMeta {
    title?: string;
    icon?: string;
    iconComponent?: Component;
    menu?: boolean;
    activeMenu?: string;
    requiresAuth?: boolean;
  }
}
