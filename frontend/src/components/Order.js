import * as React from 'react';
import './Order.css'
import { MenuContext } from '../context/MenuContext';
import { OrderContext } from '../context/OrderContext';
import { PredprContext } from '../context/PredprContext';
import { Box, Paper, IconButton, Typography, TextField, Button, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';
import { useSnackbar } from 'notistack';
import { DataGrid, GridActionsCellItem } from '@mui/x-data-grid';

export default function Order() {

  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const { setMenuItem } = React.useContext(MenuContext);
  const { stateOrder: { statusOrder, dataOrder, errorOrder }, dispatchGetOrder, dispatchAddOrder, dispatchDeleteOrder, dispatchEditOrder } = React.useContext(OrderContext);
  const { statePredpr: { dataPredpr } } = React.useContext(PredprContext);

  React.useEffect(() => {
    setMenuItem(3);
    dispatchGetOrder();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (errorOrder) {
      const key = enqueueSnackbar(errorOrder, { variant: 'error', SnackbarProps: { onClick: () => closeSnackbar(key) }, });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errorOrder]);

  // new-edit order
  const [editOrderId, setEditOrderId] = React.useState('');
  const [editOrderName, setEditOrderName] = React.useState('');
  const [editOrderPredprId, setEditOrderPredprId] = React.useState('');

  const handleEditOrderName = (e) => {
    setEditOrderName(e.target.value);
  }

  const handleEditOrderPredprId = (e) => {
    setEditOrderPredprId(e.target.value);
  }

  // order change in DB
  const orderAddEdit = () => {
    if (!editOrderId) {
      dispatchAddOrder(editOrderName, editOrderPredprId);
    } else {
      dispatchEditOrder(editOrderId, editOrderName, editOrderPredprId);
      setEditOrderId('');
    }
    setEditOrderName('');
    setEditOrderPredprId('');
  }

  // delete order in DB
  const orderDelete = (id) => {
    dispatchDeleteOrder(id);
  }

  const orderColumns = [
    { field: 'id' },
    { field: 'name', headerName: 'Наименование заказа', width: 400 },
    { field: 'predpr_name', headerName: 'Контрагент', width: 400 },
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
              setEditOrderId(params.row.id);
              setEditOrderName(params.row.name);
              setEditOrderPredprId(params.row.predpr_id);
            })}
            color="primary"
          />,
          <GridActionsCellItem
            icon={<DeleteOutlinedIcon />}
            label="Delete"
            onClick={(() => orderDelete(params.row.id))}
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
        <Paper elevation={5}>
          <DataGrid
            rows={dataOrder || []}
            columns={orderColumns}
            initialState={{ pagination: { paginationModel } }}
            pageSizeOptions={[5, 10, 20]}
            disableRowSelectionOnClick
            sx={{ border: 0, }}
            slots={{
              toolbar: title => {
                return (
                  <Box style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <Typography variant="h6">Заказы</Typography>
                    <IconButton area-label='DeleteOutlinedIcon' color="primary" onClick={(() => dispatchGetOrder())}>
                      <SyncOutlinedIcon />
                    </IconButton>
                    <Typography
                      variant='h6'
                      color={statusOrder === 'error' ? 'red' : 'primary'}
                      sx={{ ml: 1 }}
                    >{statusOrder}</Typography>
                  </Box>
                )
              }
            }}
            columnVisibilityModel={{
              id: false,
            }}
          />
          <Box
            sx={{ p: 1, width: '95%', display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}
          >
            <TextField
              sx={{ width: 400, mr: 1 }}
              value={editOrderName || ''}
              onChange={handleEditOrderName}
              id="newOrderName"
              size="small"
              label="Наименование заказа"
              variant="outlined"
            />
            <FormControl sx={{ m: 0, p: 0, mr: 1 }} size="small">
              <InputLabel id="predpr-label">Контрагент</InputLabel>
              <Select
                labelId="predpr-label"
                id="predpr-select"
                value={dataPredpr ? editOrderPredprId : ''}
                label="Контрагент"
                onChange={handleEditOrderPredprId}
                sx={{ width: 400 }}
              >
                {dataPredpr ? dataPredpr.map(el => <MenuItem key={el.id} value={el.id}>{el.name}</MenuItem>) : null}
              </Select>
            </FormControl>
            <Button size="small" onClick={orderAddEdit} variant="outlined"><AddOutlinedIcon /><EditOutlinedIcon /></Button>
          </Box>
        </Paper>
      </Box>
    </>
  )
}