import * as React from 'react';
import { Box, Tabs, Tab, Paper } from '@mui/material';
import { MenuContext } from '../context/MenuContext';
import { Link, useLocation } from 'react-router-dom';

export default function Header() {
  
  const { setMenuItem } = React.useContext(MenuContext);
  const location = useLocation();

  // Определяем активную вкладку ТОЛЬКО на основе текущего пути
  const getActiveTabFromPath = () => {
    const pathToMenuItem = {
      '/spec': 0,
      '/order': 1,
      '/prod': 2,
      '/predpr': 3,
      '/discovery': 4
    };
    
    return pathToMenuItem[location.pathname] || 0;
  };

  // Всегда синхронизируем menuItem с текущим путем
  const activeMenuItem = getActiveTabFromPath();

  const handleChange = (event, newValue) => {
    setMenuItem(newValue);
  };

  // Маппинг путей к индексам вкладок
  const tabConfig = [
    { label: "Specifications", path: "/spec" },
    { label: "Orders", path: "/order" },
    { label: "Products", path: "/prod" },
    { label: "Partners", path: "/predpr" },
    { label: "Discovery", path: "/discovery" }
  ];

  return (
    <Box sx={{ 
          borderBottom: 1, 
          borderColor: 'divider',
          mb: 1
          }}>
      <Paper elevation={5}>
        <Tabs
          value={activeMenuItem} // Используем вычисленное значение из пути
          onChange={handleChange}
        >
          {tabConfig.map((tab, index) => (
            <Tab 
              key={tab.path}
              label={tab.label} 
              to={tab.path} 
              component={Link}
            />
          ))}
        </Tabs>
      </Paper>
    </Box>
  );
}