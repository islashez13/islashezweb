import React, { createContext, useContext, useEffect, useState } from 'react';
import { SiteConfig } from '../types';
import { subscribeToConfig } from '../services/db';
import { INITIAL_SITE_CONFIG } from '../constants';

interface ConfigContextType {
  config: SiteConfig;
  loading: boolean;
}

const ConfigContext = createContext<ConfigContextType>({
  config: INITIAL_SITE_CONFIG,
  loading: true,
});

export const ConfigProvider = ({ children }: { children?: React.ReactNode }) => {
  const [config, setConfig] = useState<SiteConfig>(INITIAL_SITE_CONFIG);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToConfig((newConfig) => {
      setConfig(newConfig);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <ConfigContext.Provider value={{ config, loading }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => useContext(ConfigContext);