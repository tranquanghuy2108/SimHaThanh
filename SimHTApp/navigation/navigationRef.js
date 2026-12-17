import { createNavigationContainerRef } from "@react-navigation/native";
import { AppConst } from "../constants/AppConst";

export const navigationRef = createNavigationContainerRef();

export const resetToGuestHome = () => {
  if (!navigationRef.isReady()) return;

  navigationRef.resetRoot({
    index: 0,
    routes: [
      {
        name: AppConst.StackConst.BOTTOM_STACK,
        state: {
          index: 0,
          routes: [
            {
              name: AppConst.BottomScreenConst.HOME_BOTTOM_SCREEN,
              state: {
                index: 0,
                routes: [{ name: AppConst.ScreenConst.HOME_SCREEN }],
              },
            },
          ],
        },
      },
    ],
  });
};
