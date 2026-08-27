import { lazy } from 'react';
import { Route, Navigate } from 'react-router-dom';

import * as URLS from 'config/urls';

const SettingsLayout = lazy(() => import('components/SettingsLayout'));
const PaddleProvider = lazy(() =>
  import('contexts/Paddle.ee').then((module) => ({
    default: module.PaddleProvider,
  })),
);
const ProfileSettings = lazy(() => import('pages/ProfileSettings'));
const BillingAndUsageSettings = lazy(() =>
  import('pages/BillingAndUsageSettings/index.ee'),
);
const PlanUpgrade = lazy(() => import('pages/PlanUpgrade/index.ee'));

export default (
  <>
    <Route
      path={URLS.SETTINGS_PROFILE}
      element={
        <SettingsLayout>
          <ProfileSettings />
        </SettingsLayout>
      }
    />

    <Route
      path={URLS.SETTINGS_BILLING_AND_USAGE}
      element={
        <SettingsLayout>
          <BillingAndUsageSettings />
        </SettingsLayout>
      }
    />

    <Route
      path={URLS.SETTINGS_PLAN_UPGRADE}
      element={
        <SettingsLayout>
          <PaddleProvider>
            <PlanUpgrade />
          </PaddleProvider>
        </SettingsLayout>
      }
    />

    <Route
      path={URLS.SETTINGS}
      element={<Navigate to={URLS.SETTINGS_PROFILE} replace />}
    />
  </>
);
