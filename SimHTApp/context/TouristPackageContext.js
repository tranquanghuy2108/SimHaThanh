import React, { createContext, useState, useContext } from "react";
import axios from "axios";
import Config from "../constants/Config";
import { SetLoadingContext } from "./SetLoadingContext";

const TouristPackageContext = createContext();
const TouristPackageProvider = ({ children }) => {

    const { SetLoading } = useContext(SetLoadingContext);
    //
    const [simTouristPackages, SetSimTouristPackageState] = useState(/** @type {import("../models/api").ProductTypeOfSimData[] | null} */ (null));
    const GetSimTouristPackage = () => {
        SetLoading(true);
        axios.get(Config.BASE_URL + '/api/sim/get-tourist-sim',
            {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
            }).then((response) => {
                SetSimTouristPackageState(response.data);
                SetLoading(false);
                return true;
            }).catch((error) => {
                console.error('GetSimTouristPackage Err: ', error);
                SetSimTouristPackageState(null);
                SetLoading(false);
                return false;
            });
    }

    //

    return (
        <TouristPackageContext.Provider value={{
            GetSimTouristPackage, simTouristPackages
        }}>
            {children}
        </TouristPackageContext.Provider>
    );
}

export { TouristPackageContext, TouristPackageProvider }
