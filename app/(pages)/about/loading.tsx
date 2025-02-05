"use client";
import React from "react";
import { Skeleton, Row, Col } from "antd";
import styles from "./intro.module.scss";

export default function LoadingSkeleton() {
	return (
		<div className={styles["loading-skeleton"]}>
			<Row gutter={[24, 24]}>
				<Col span={24}>
					<Skeleton active paragraph={{ rows: 4 }} />
				</Col>
			</Row>
		</div>
	);
}
