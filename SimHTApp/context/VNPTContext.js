import React, { createContext, useState, useContext, useRef, useEffect, useCallback } from "react";
import axios from "axios";
import Config from "../constants/Config";
import { AuthContext } from "./AuthContext";
import { SetLoadingContext } from "./SetLoadingContext";

const VNPTContext = createContext();
const VNPTProvider = ({ children }) => {

    const { userToken } = useContext(AuthContext);
    const { SetLoading } = useContext(SetLoadingContext);
    //
    const [vinaPackageDatas, SetVinaPackageState] = useState(/** @type {import("../models/api").GetAvailablePersonalizedPackages_DATA_ITEM[] | null} */ (null));
    const [isLoadingPackages, SetLoadingPackages] = useState(false);
    const [vinaPackageError, SetVinaPackageError] = useState(null);
    const packageRequestIdRef = useRef(0);

    const ResetPackageLookup = useCallback(() => {
        packageRequestIdRef.current += 1;
        SetVinaPackageState(null);
        SetVinaPackageError(null);
        SetLoadingPackages(false);
        SetLoading(false);
    }, [SetLoading]);

    useEffect(() => {
        if (!userToken) {
            packageRequestIdRef.current += 1;
            SetVinaPackageState(null);
            SetVinaPackageError(null);
            SetLoadingPackages(false);
            SetLoading(false);
        }
    }, [userToken]);


    const GetPackageOfSim = async (phoneNumber) => {
        const requestId = ++packageRequestIdRef.current;
        SetLoadingPackages(true);
        SetVinaPackageError(null);
        SetVinaPackageState(null);
        SetLoading(true);
        try {
            const response = await axios.post(
                Config.BASE_URL + '/api/vnpt/cac-goi-cho-thue-bao-vnpt',
                phoneNumber,
                {
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + userToken
                    },
                },
            );
            const packageData = Array.isArray(response.data)
                ? response.data
                : Array.isArray(response.data?.data)
                    ? response.data.data
                    : null;
            if (!packageData) {
                throw new Error('Dữ liệu gói cước không đúng định dạng.');
            }
            if (requestId === packageRequestIdRef.current) {
                SetVinaPackageState(packageData);
            }
            return packageData;
        } catch (error) {
            console.error('Error loading Vinaphone packages:', error);
            if (requestId === packageRequestIdRef.current) {
                SetVinaPackageState(null);
                SetVinaPackageError('Không tải được danh sách gói cước. Vui lòng thử lại.');
            }
            throw error;
        } finally {
            if (requestId === packageRequestIdRef.current) {
                SetLoadingPackages(false);
                SetLoading(false);
            }
        }
    }
    return (
        <VNPTContext.Provider value={{
            GetPackageOfSim, ResetPackageLookup, vinaPackageDatas, isLoadingPackages, vinaPackageError

        }}>
            {children}
        </VNPTContext.Provider>
    );
}

export { VNPTContext, VNPTProvider }
