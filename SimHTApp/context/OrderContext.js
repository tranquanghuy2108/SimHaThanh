
import React, { createContext, useState,useContext, useEffect } from "react";
import axios from "axios";
import Config from "../constants/Config";
import { AuthContext } from "./AuthContext";

import { SetLoadingContext } from "./SetLoadingContext";
import { Alert } from "react-native";
const OrderContext = createContext();

const OrderProvider = ({children})=>
{

    const {userToken,userInfos} = useContext(AuthContext);
    const [orderDatas,GetAllOrderDatas] = useState(/** @type {import("../models/api").SIMOrderViewAPIModel[] | null} */ (null));
    const [orderSimDatas,GetOrderSimDatas] = useState(null);
    const {SetLoading} = useContext(SetLoadingContext);

    useEffect(() => {
      if (!userToken) {
        GetAllOrderDatas(null);
        GetOrderSimDatas(null);
      }
    }, [userToken]);

    const CreateOrder = async (
      payMode,
      simID,
      simPrice,
      discount,
      name,
      phoneNumber,
      address,
      note,
      orderPrice,
      buyEsim = false,
      installmentPeriod = 0,
      dateOfPayment = 0,
      endDateInstallment = new Date(),
      downPayment = 0,
      totalInstallPayment = 0,
      monthlyInstallmentPayment = 0,
      interestRate = 0,
    ) => {
        SetLoading(true);
        try {
          const numericSimId = Number(simID);
          if (!Number.isSafeInteger(numericSimId) || numericSimId <= 0) {
            throw new Error("Thông tin SIM không hợp lệ. Vui lòng chọn lại SIM.");
          }
          const amounts = [simPrice, orderPrice, discount, installmentPeriod,
            dateOfPayment, downPayment, totalInstallPayment, monthlyInstallmentPayment, interestRate];
          if (amounts.some((value) => value == null || value === "" || !Number.isFinite(Number(value)) || Number(value) < 0)) {
            throw new Error("Thông tin giá hoặc trả góp không hợp lệ. Vui lòng kiểm tra lại.");
          }
          const response = await axios.post(Config.BASE_URL+'/api/sim/create-order',
        {
              "id": 0,
              "userId": userInfos.id,
              "simInOrders": [{
                "simId": numericSimId,
                "usingEsim": buyEsim,
                "simPrice": Number(simPrice),
              }],
              "priceOrder": Number(orderPrice),
              "priceOfSim": Number(simPrice),
              "typePriceSimOrder": 0,
              "discount": Number(discount),
              "simEmbryoFee": 0,
              "simServiceFee": 0,
              "name": name,
              "phoneNum": phoneNumber,
              "userBuyId": userInfos.id,
              "address": address,
              "contactId": 0,
              "pic": "c09b6c9b-3405-4abb-b39f-2faa705226d8",
              "note": note,
              "status": 0,
              "paymentType": Number(payMode),
              "updateBy": userInfos.id,
              "installmentPeriod": Number(installmentPeriod),
              "dateOfPayment": Number(dateOfPayment),
              "installmentEndDate": new Date(endDateInstallment).toISOString(),
              "downPayment": Number(downPayment),
              "installmentPayment": Number(totalInstallPayment),
              "monthlyInstallmentPayment": Number(monthlyInstallmentPayment),
              "interestRate": Number(interestRate)
        },
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + userToken
          },
        });
          if (response.data?.code != null && String(response.data.code) !== "1") {
            throw new Error(response.data.message || "Không thể tạo đơn hàng. Vui lòng thử lại.");
          }
          GetAllOrder();
          Alert.alert(
            'Mua hàng thành công',
            'Cảm ơn bạn đã mua hàng!',
            [
              { text: 'OK', onPress: () => console.log('Đóng thông báo') }
            ],
            { cancelable: false }
          );
          return true;
        } catch (error) {
          Alert.alert(
            'Mua hàng thất bại',
            error.response?.data?.message || error.message || 'Có lỗi xảy ra. Vui lòng thử lại!',
            [
              { text: 'OK', onPress: () => console.log('Đóng thông báo') }
            ],
            { cancelable: false }
          );
          return false;
        } finally {
          SetLoading(false);
        }
      }
      
    const CreateSimDataOrder = (productTypeId, amount, buyEsim, name, phoneNumber, address, note, orderPrice, payMode) => { 
      
      console.log("Mua sim data buyEsim " + buyEsim);
      axios.post(Config.BASE_URL+'/api/sim/create-simdata-order', 
      {
            "productTypeId": productTypeId,
            "priceOrder": orderPrice,
            "userBuyId": userInfos.id,
            "cusName": name,
            "cusPhone": phoneNumber,
            "cusAddress": address,
            "cusProvince": "",
            "amount": amount,
            "buyEsim": buyEsim,
            "cusNote": note,
            "paymentMethod": payMode
      },
      {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + userToken
        },
      }).then((response) => {
        GetAllOrder();
        Alert.alert(
          'Thông báo',
          response.data.message,
          [
            { text: 'OK', onPress: () => console.log('Đóng thông báo') }
          ],
          { cancelable: false }
        );
        SetLoading(false);
        return true;
      }).catch((error) => { 
        Alert.alert(
          'Mua hàng thất bại',
          'Có lỗi xảy ra. Vui lòng thử lại!',
          [
            { text: 'OK', onPress: () => console.log('Đóng thông báo') }
          ],
          { cancelable: false }
        );
        console.error("CreateSimDataOrder Err: " + error);
        SetLoading(false);
        return false;
      });
    }

      const GetAllOrder = () => { 
        SetLoading(true);
        axios.post(Config.BASE_URL+'/api/sim/all-orders-list', 
          userInfos.id
        ,
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + userToken
          },
        }).then((response) => {
          GetAllOrderDatas(response.data.data);
          SetLoading(false);
          return true;
        }).catch((error) => { 
          console.error("GetAllOrder Err: " + error);
          SetLoading(false);
          return false;
        });
      }

      const CancelOrder = (orderID) => { 
        SetLoading(true);
        axios.post(Config.BASE_URL+'/api/sim/cancel-order', 
        orderID
        ,
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + userToken
          },
        }).then((response) => {
          Alert.alert(
            'Hủy đơn thành công',
            'Cảm ơn bạn đã quan tâm về sản phẩm!',
            [
              { text: 'OK', onPress: () => console.log('Đóng thông báo') }
            ],
            { cancelable: false }
          );
          GetAllOrder();
          SetLoading(false);
          return true;
        }).catch((error) => { 
          Alert.alert(
            'Hủy đơn thất bại',
            'Có lỗi xảy ra. Vui lòng thử lại!',
            [
              { text: 'OK', onPress: () => console.log('Đóng thông báo') }
            ],
            { cancelable: false }
          );
          SetLoading(false);
          return false;
        });
      }

    return(
        <OrderContext.Provider value={{
            CreateOrder,CreateSimDataOrder,GetAllOrder,CancelOrder,
            orderDatas,orderSimDatas
          }}>
            {children}
        </OrderContext.Provider>
    );
}

export {OrderContext,OrderProvider}
