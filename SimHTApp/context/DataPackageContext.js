import React, { createContext, useState, useContext } from "react";
import axios from "axios";
import Config from "../constants/Config";
import { SetLoadingContext } from "./SetLoadingContext";

const DataPackageContext = createContext();
const DataPackageProvider = ({ children }) => {

    const { SetLoading } = useContext(SetLoadingContext);
    //
    const [simDataPackages, SetSimDataPackageState] = useState(/** @type {import("../models/api").ProductTypeOfSimData[] | null} */ (null));
    const GetSimDataPackage = () => {
        SetLoading(true);
        axios.get(Config.BASE_URL + '/api/sim/get-data-sim',
            {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
            }).then((response) => {
                SetSimDataPackageState(response.data);
                SetLoading(false);
                return true;
            }).catch((error) => {
                console.error('GetSimDataPackage Err: ', error);
                SetSimDataPackageState(null);
                SetLoading(false);
                return false;
            });
    }

    //

    return (
        <DataPackageContext.Provider value={{
            GetSimDataPackage, simDataPackages
        }}>
            {children}
        </DataPackageContext.Provider>
    );
}

export { DataPackageContext, DataPackageProvider }
