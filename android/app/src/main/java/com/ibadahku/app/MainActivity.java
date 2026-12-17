package com.ibadahku.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(KompasPlugin.class);
        registerPlugin(WidgetPlugin.class);
        registerPlugin(AdzanPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
