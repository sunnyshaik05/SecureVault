package com.sunny.securevault.dto;

import com.sunny.securevault.entity.Permission;



public class UpdatePermissionRequest {

    private Permission permission;

    public Permission getPermission() {
        return permission;
    }

    public void setPermission(Permission permission) {
        this.permission = permission;
    }

}