package com.sunny.securevault.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sunny.securevault.entity.Device;

@Repository
public interface DeviceRepository extends JpaRepository<Device, Long> {

    Optional<Device> findByEmailAndDeviceInfo(
            String email,
            String deviceInfo
    );
}