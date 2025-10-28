import * as React from 'react';
import './Spec.css'
import { MenuContext } from '../context/MenuContext';
import { SpecContext } from '../context/SpecContext';
import { OrderContext } from '../context/OrderContext';
import { PredprContext } from '../context/PredprContext';
import { CategContext } from '../context/CategContext';
import { ProdContext } from '../context/ProdContext';
import { Box, Paper, IconButton, Typography, TextField, Button, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';
import { useSnackbar } from 'notistack';
import { DataGrid, GridActionsCellItem } from '@mui/x-data-grid';

export default function Spec() {

  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const { setMenuItem } = React.useContext(MenuContext);
  const { stateSpec: { statusSpec, dataSpec, errorSpec }, dispatchGetSpecByOrder, dispatchAddSpec, dispatchDeleteSpec, dispatchEditSpec } = React.useContext(SpecContext);
  const { stateOrder: { dataOrder }, dispatchGetOrderByPredpr, dispatchAddOrder } = React.useContext(OrderContext);
  const { statePredpr: { dataPredpr }, dispatchGetPredpr } = React.useContext(PredprContext);
  const { stateCateg: { dataCateg }, dispatchGetCateg } = React.useContext(CategContext);
  const { stateProd: { dataProd }, dispatchGetProdByCateg } = React.useContext(ProdContext);

  React.useEffect(() => {
    setMenuItem(0);
    // Загружаем начальные данные
    dispatchGetPredpr();
    dispatchGetCateg();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (errorSpec) {
      const key = enqueueSnackbar(errorSpec, { variant: 'error', SnackbarProps: { onClick: () => closeSnackbar(key) }, });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errorSpec]);

  // states
  const [selectedPredpr, setSelectedPredpr] = React.useState('');
  const [selectedOrder, setSelectedOrder] = React.useState('');
  const [newOrderName, setNewOrderName] = React.useState('');
  const [editSpecId, setEditSpecId] = React.useState('');
  const [selectedCateg, setSelectedCateg] = React.useState('');
  const [selectedProd, setSelectedProd] = React.useState('');
  const [prodPrice, setProdPrice] = React.useState('');
  const [prodKol, setProdKol] = React.useState(1);

  // Подготовленные данные для таблицы с вычисленной суммой
  const tableData = React.useMemo(() => {
    if (!dataSpec) return [];
    
    return dataSpec.map(item => ({
      ...item,
      sum: (parseFloat(item.price) || 0) * (parseInt(item.kol) || 0),
      formattedPrice: `${(parseFloat(item.price) || 0).toFixed(2)} ₽`,
      formattedSum: `${((parseFloat(item.price) || 0) * (parseInt(item.kol) || 0)).toFixed(2)} ₽`
    }));
  }, [dataSpec]);

  // Расчет итоговой суммы
  const totalSum = React.useMemo(() => {
    if (!tableData || tableData.length === 0) return 0;
    return tableData.reduce((sum, item) => sum + (item.sum || 0), 0);
  }, [tableData]);

  // Загрузка продуктов при изменении категории
  React.useEffect(() => {
    if (selectedCateg) {
      dispatchGetProdByCateg(selectedCateg);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCateg]);

  // Сброс продуктов при смене категории
  React.useEffect(() => {
    setSelectedProd('');
    setProdPrice('');
  }, [selectedCateg]);

  // Обновление цены при выборе продукта
  React.useEffect(() => {
    if (selectedProd && dataProd) {
      const product = dataProd.find(p => p.id === parseInt(selectedProd));
      if (product) {
        setProdPrice(product.price);
      }
    }
  }, [selectedProd, dataProd]);

  // handlers
  const handlePredprChange = (e) => {
    setSelectedPredpr(e.target.value);
    dispatchGetOrderByPredpr(e.target.value);
    setSelectedOrder('');
  };

  const handleOrderChange = (e) => {
    setSelectedOrder(e.target.value);
    if (e.target.value) {
      dispatchGetSpecByOrder(e.target.value);
    }
  };

  const handleCategChange = (e) => {
    setSelectedCateg(e.target.value);
  };

  const handleProdChange = (e) => {
    setSelectedProd(e.target.value);
  };

  // ОБНОВЛЕННАЯ ФУНКЦИЯ: после создания заказа автоматически выбираем его
  const handleNewOrder = () => {
    if (newOrderName && selectedPredpr) {
      // Создаем заказ
      fetch("http://localhost:3001/order", {
        method: 'POST',
        headers: { "Accept": "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ name: newOrderName, predpr_id: selectedPredpr })
      })
      .then(response => response.json())
      .then(result => {
        console.log('Order creation response:', result); // Для дебага
        
        // Проверяем успешность по статусу 200
        if (result.status === 200) {
          const newOrderId = result.data.id;
          setNewOrderName('');
          
          // Обновляем список заказов и выбираем новый
          dispatchGetOrderByPredpr(selectedPredpr);
          
          // Ждем немного чтобы список обновился, затем выбираем новый заказ
          setTimeout(() => {
            setSelectedOrder(newOrderId.toString());
            dispatchGetSpecByOrder(newOrderId);
          }, 500);
          
          enqueueSnackbar('Заказ успешно создан и выбран!', { variant: 'success' });
        } else {
          // Если статус не 200, показываем сообщение об ошибке
          enqueueSnackbar('Ошибка при создании заказа: ' + (result.message || 'Неизвестная ошибка'), { variant: 'error' });
        }
      })
      .catch((ex) => {
        console.log("Failed!!! " + ex);
        enqueueSnackbar('Ошибка сети при создании заказа: ' + ex.message, { variant: 'error' });
      });
    } else {
      alert("Заполните название заказа и выберите контрагента!");
    }
  };

  const handleCancelEdit = () => {
    setEditSpecId('');
    setSelectedCateg('');
    setSelectedProd('');
    setProdPrice('');
    setProdKol(1);
  };

  // spec operations
  const specAddEdit = () => {
    if (!selectedOrder) {
      alert("Выберите заказ!");
      return;
    }
    if (!selectedProd) {
      alert("Выберите товар!");
      return;
    }
    if (prodKol < 1) {
      alert("Количество должно быть больше 0!");
      return;
    }

    if (!editSpecId) {
      dispatchAddSpec(selectedOrder, selectedProd, prodKol);
    } else {
      dispatchEditSpec(editSpecId, selectedOrder, selectedProd, prodKol);
    }
    handleCancelEdit();
  };

  const specDelete = (id) => {
    if (selectedOrder) {
      dispatchDeleteSpec(id, selectedOrder);
    }
  };

  const specColumns = [
    { field: 'id' },
    { field: 'prod', headerName: 'Товар', width: 300 },
    { field: 'categ', headerName: 'Категория', width: 250 },
    { 
      field: 'formattedPrice', 
      headerName: 'Цена', 
      width: 100
    },
    { field: 'kol', headerName: 'Количество', width: 120 },
    { 
      field: 'formattedSum', 
      headerName: 'Сумма', 
      width: 120
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Действия',
      width: 100,
      cellClassName: 'actions',
      getActions: (params) => {
        return [
          <GridActionsCellItem
            icon={<EditOutlinedIcon />}
            label="Edit"
            onClick={(() => {
              setEditSpecId(params.row.id);
              // Находим категорию по имени
              const category = dataCateg?.find(categ => categ.name === params.row.categ);
              if (category) {
                setSelectedCateg(category.id);
                // После установки категории загрузим продукты и выберем нужный
                setTimeout(() => {
                  const product = dataProd?.find(prod => prod.name === params.row.prod);
                  if (product) {
                    setSelectedProd(product.id);
                  }
                }, 100);
              }
              setProdPrice(params.row.price);
              setProdKol(params.row.kol);
            })}
            color="primary"
          />,
          <GridActionsCellItem
            icon={<DeleteOutlinedIcon />}
            label="Delete"
            onClick={(() => specDelete(params.row.id))}
            color="primary"
          />,
        ];
      }
    }
  ];

  const paginationModel = { page: 0, pageSize: 10 };

  return (
    <>
      <Box sx={{ width: '100%' }}>
        <Paper elevation={5} sx={{ p: 2, mb: 2 }}>
          <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <FormControl sx={{ minWidth: 300 }} size="small">
              <InputLabel id="predpr-label">Контрагент</InputLabel>
              <Select
                labelId="predpr-label"
                value={selectedPredpr}
                label="Контрагент"
                onChange={handlePredprChange}
              >
                {dataPredpr?.map(el => (
                  <MenuItem key={el.id} value={el.id}>{el.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 300 }} size="small">
              <InputLabel id="order-label">Заказ</InputLabel>
              <Select
                labelId="order-label"
                value={selectedOrder}
                label="Заказ"
                onChange={handleOrderChange}
              >
                {dataOrder?.map(el => (
                  <MenuItem key={el.id} value={el.id}>{el.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              sx={{ minWidth: 300 }}
              value={newOrderName}
              onChange={(e) => setNewOrderName(e.target.value)}
              size="small"
              label="Новый заказ"
              variant="outlined"
              placeholder="Введите название заказа"
            />
            <Button 
              onClick={handleNewOrder} 
              variant="outlined"
              disabled={!newOrderName || !selectedPredpr}
            >
              Добавить заказ
            </Button>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <Typography variant="body2" sx={{ minWidth: 50 }}>
              {editSpecId ? `ID: ${editSpecId}` : 'Новая позиция'}
            </Typography>
            
            <FormControl sx={{ minWidth: 200 }} size="small">
              <InputLabel id="categ-label">Категория</InputLabel>
              <Select
                labelId="categ-label"
                value={selectedCateg}
                label="Категория"
                onChange={handleCategChange}
              >
                {dataCateg?.map(el => (
                  <MenuItem key={el.id} value={el.id}>{el.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl sx={{ minWidth: 200 }} size="small">
              <InputLabel id="prod-label">Товар</InputLabel>
              <Select
                labelId="prod-label"
                value={selectedProd}
                label="Товар"
                onChange={handleProdChange}
                disabled={!selectedCateg}
              >
                {dataProd?.map(el => (
                  <MenuItem key={el.id} value={el.id}>{el.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              sx={{ width: 100 }}
              value={prodPrice}
              size="small"
              label="Цена"
              variant="outlined"
              disabled
            />

            <TextField
              sx={{ width: 120 }}
              value={prodKol}
              onChange={(e) => setProdKol(Number(e.target.value))}
              size="small"
              label="Количество"
              type="number"
              inputProps={{ min: 1 }}
              variant="outlined"
            />

            <Button 
              onClick={specAddEdit} 
              variant="outlined"
              disabled={!selectedOrder || !selectedProd || prodKol < 1}
              startIcon={editSpecId ? <EditOutlinedIcon /> : <AddOutlinedIcon />}
            >
              {editSpecId ? 'Обновить' : 'Добавить'}
            </Button>

            {editSpecId && (
              <Button onClick={handleCancelEdit} variant="outlined" color="secondary">
                Отмена
              </Button>
            )}
          </Box>
        </Paper>

        <Paper elevation={5}>
          <DataGrid
            rows={tableData}
            columns={specColumns}
            initialState={{ pagination: { paginationModel } }}
            pageSizeOptions={[5, 10, 20]}
            disableRowSelectionOnClick
            sx={{ border: 0 }}
            slots={{
              toolbar: title => {
                return (
                  <Box style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <Typography variant="h6">Спецификация заказа</Typography>
                    <IconButton 
                      area-label='Sync' 
                      color="primary" 
                      onClick={() => selectedOrder && dispatchGetSpecByOrder(selectedOrder)}
                      disabled={!selectedOrder}
                    >
                      <SyncOutlinedIcon />
                    </IconButton>
                    <Typography
                      variant='h6'
                      color={statusSpec === 'error' ? 'red' : 'primary'}
                      sx={{ ml: 1 }}
                    >
                      {statusSpec}
                    </Typography>
                  </Box>
                )
              }
            }}
            columnVisibilityModel={{
              id: false,
            }}
          />
          
          {/* Блок с итоговой суммой */}
          <Box sx={{ 
            p: 2, 
            display: 'flex', 
            justifyContent: 'flex-end', 
            alignItems: 'center',
            borderTop: '1px solid',
            borderColor: 'divider',
            backgroundColor: '#f5f5f5'
          }}>
            <Typography variant="h6" sx={{ mr: 2, fontWeight: 'bold' }}>
              Итоговая сумма заказа:
            </Typography>
            <Typography 
              variant="h5" 
              sx={{ 
                fontWeight: 'bold',
                color: 'primary.main',
                minWidth: '150px',
                textAlign: 'right'
              }}
            >
              {totalSum.toFixed(2)} ₽
            </Typography>
          </Box>
        </Paper>
      </Box>
    </>
  )
}