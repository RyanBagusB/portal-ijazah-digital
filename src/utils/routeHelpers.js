import { routesConfig } from "../config/routes";

export function flattenRoutes(routes) {
  const result = [];

  function recurse(list, parent = null) {
    for (const route of list) {
      result.push({ ...route, parent });

      if (route.children) {
        recurse(route.children, route.path);
      }
    }
  }

  recurse(routes);
  return result;
}

const flatRoutes = flattenRoutes(routesConfig);

function isDynamicRouteMatch(routePath, pathname) {
  const pattern = routePath
    .replace(/\//g, "\\/")
    .replace(/\[[^\]]+\]/g, "[^/]+");

  const regex = new RegExp(`^${pattern}$`);

  return regex.test(pathname);
}

function findMatchedRoute(pathname) {
  return flatRoutes.find((route) => {
    if (route.path === pathname) return true;

    if (route.dynamic) {
      return isDynamicRouteMatch(route.path, pathname);
    }

    return false;
  });
}

export function getRoutesByRole(role) {
  return flatRoutes.filter((route) => route.roles.includes(role));
}

export function getBreadcrumbs(pathname) {
  const crumbs = [];
  let current = findMatchedRoute(pathname);

  while (current) {
    crumbs.unshift({
      label: current.label,
      path: current.path,
    });

    current = current.parent
      ? flatRoutes.find((route) => route.path === current.parent)
      : null;
  }

  return crumbs;
}

export function getActivePaths(pathname) {
  const route = findMatchedRoute(pathname);

  if (!route) return [];

  const active = [route.path];
  let current = route;

  while (current.parent) {
    active.push(current.parent);
    current = flatRoutes.find((route) => route.path === current.parent);
  }

  return active;
}
