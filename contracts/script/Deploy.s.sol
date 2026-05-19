// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script, console2} from "forge-std/Script.sol";
import {CallItEscrow} from "../src/CallItEscrow.sol";

contract Deploy is Script {
    address constant MUSD_TESTNET = 0x118917a40FAF1CD7a13dB0Ef56C86De7973Ac503;

    function run() external returns (CallItEscrow escrow) {
        address mezo = vm.envOr("MEZO_ADDRESS", address(0x7B7c000000000000000000000000000000000001));
        uint256 deployerKey = vm.envUint("DEPLOYER_PRIVATE_KEY");

        vm.startBroadcast(deployerKey);
        escrow = new CallItEscrow(MUSD_TESTNET, mezo);
        vm.stopBroadcast();

        console2.log("CallItEscrow deployed at:", address(escrow));
        console2.log("MUSD:", MUSD_TESTNET);
        console2.log("MEZO:", mezo);
    }
}
